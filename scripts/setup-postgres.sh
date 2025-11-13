#!/bin/bash

# ==============================================================================
# PostgreSQL Production Setup Script for EC2
# ==============================================================================
# This script installs and configures PostgreSQL 15 for production use
#
# Usage:
#   Interactive mode:  sudo ./setup-postgres.sh
#   Non-interactive:   sudo ./setup-postgres.sh <db_name> <db_user> <db_password>
#
# Examples:
#   sudo ./setup-postgres.sh
#   sudo ./setup-postgres.sh smartcontact_db smartcontact_user mySecurePass123
# ==============================================================================

set -e  # Exit on any error

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    log_error "Please run as root (use sudo)"
    exit 1
fi

# ==============================================================================
# 1. Install PostgreSQL 15
# ==============================================================================
install_postgresql() {
    log_info "Installing PostgreSQL 15..."

    # Add PostgreSQL APT repository
    apt-get update
    apt-get install -y wget ca-certificates

    # Import repository signing key
    wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | apt-key add -

    # Add repository
    echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list

    # Update and install
    apt-get update
    apt-get install -y postgresql-15 postgresql-contrib-15

    log_success "PostgreSQL 15 installed successfully"
}

# ==============================================================================
# 2. Configure PostgreSQL for Production
# ==============================================================================
configure_postgresql() {
    log_info "Configuring PostgreSQL for production..."

    # Get total system memory in MB
    TOTAL_MEM=$(free -m | awk '/^Mem:/{print $2}')

    # Calculate optimal settings based on available memory
    # shared_buffers: 25% of RAM (capped at 8GB)
    SHARED_BUFFERS=$(( TOTAL_MEM / 4 ))
    [ $SHARED_BUFFERS -gt 8192 ] && SHARED_BUFFERS=8192

    # effective_cache_size: 50% of RAM
    EFFECTIVE_CACHE=$(( TOTAL_MEM / 2 ))

    # maintenance_work_mem: 5% of RAM (capped at 2GB)
    MAINTENANCE_MEM=$(( TOTAL_MEM / 20 ))
    [ $MAINTENANCE_MEM -gt 2048 ] && MAINTENANCE_MEM=2048

    # work_mem: (RAM / max_connections) / 4
    WORK_MEM=$(( (TOTAL_MEM / 100) / 4 ))
    [ $WORK_MEM -lt 4 ] && WORK_MEM=4

    log_info "Memory settings calculated:"
    log_info "  Total RAM: ${TOTAL_MEM}MB"
    log_info "  shared_buffers: ${SHARED_BUFFERS}MB"
    log_info "  effective_cache_size: ${EFFECTIVE_CACHE}MB"
    log_info "  maintenance_work_mem: ${MAINTENANCE_MEM}MB"
    log_info "  work_mem: ${WORK_MEM}MB"

    # Backup original config
    cp /etc/postgresql/15/main/postgresql.conf /etc/postgresql/15/main/postgresql.conf.backup

    # Update postgresql.conf
    cat >> /etc/postgresql/15/main/postgresql.conf <<EOF

# ==============================================================================
# SmartContact AI Production Configuration
# ==============================================================================

# Memory Configuration
shared_buffers = ${SHARED_BUFFERS}MB
effective_cache_size = ${EFFECTIVE_CACHE}MB
maintenance_work_mem = ${MAINTENANCE_MEM}MB
work_mem = ${WORK_MEM}MB

# Connection Settings
max_connections = 100
listen_addresses = 'localhost'  # Only local connections by default

# Query Performance
random_page_cost = 1.1  # Optimized for SSD
effective_io_concurrency = 200

# Write-Ahead Log (WAL) Settings
wal_buffers = 16MB
min_wal_size = 1GB
max_wal_size = 4GB
checkpoint_completion_target = 0.9

# Logging Configuration (for performance monitoring)
logging_collector = on
log_directory = 'log'
log_filename = 'postgresql-%Y-%m-%d_%H%M%S.log'
log_rotation_age = 1d
log_rotation_size = 100MB
log_line_prefix = '%t [%p]: [%l-1] user=%u,db=%d,app=%a,client=%h '
log_checkpoints = on
log_connections = on
log_disconnections = on
log_duration = off
log_lock_waits = on

# Slow Query Logging (queries > 1000ms)
log_min_duration_statement = 1000

# Autovacuum (maintenance)
autovacuum = on
autovacuum_max_workers = 3
autovacuum_naptime = 10s

# Statistics
shared_preload_libraries = 'pg_stat_statements'
pg_stat_statements.track = all
pg_stat_statements.max = 10000
track_activity_query_size = 2048
track_io_timing = on

EOF

    log_success "PostgreSQL configuration updated"
}

# ==============================================================================
# 3. Create Database and User
# ==============================================================================
setup_database() {
    log_info "Setting up database and user..."

    # Check if credentials were passed as arguments (non-interactive mode)
    if [ -n "$1" ] && [ -n "$2" ]; then
        # Non-interactive mode: use provided arguments
        DB_NAME="$1"
        DB_USER="$2"
        DB_PASSWORD="$3"
        log_info "Using provided credentials (non-interactive mode)"
        log_info "  Database: $DB_NAME"
        log_info "  User: $DB_USER"
    else
        # Interactive mode: prompt user
        read -p "Enter database name [smartcontact_db]: " DB_NAME
        DB_NAME=${DB_NAME:-smartcontact_db}

        read -p "Enter database user [smartcontact_user]: " DB_USER
        DB_USER=${DB_USER:-smartcontact_user}

        read -sp "Enter database password (leave empty to generate): " DB_PASSWORD
        echo
    fi

    # Generate password if not provided
    if [ -z "$DB_PASSWORD" ]; then
        DB_PASSWORD=$(openssl rand -base64 32)
        log_info "Generated password: $DB_PASSWORD"
    fi

    # Create database and user
    sudo -u postgres psql <<EOF
-- Create user
CREATE USER $DB_USER WITH PASSWORD '$DB_PASSWORD';

-- Create database
CREATE DATABASE $DB_NAME OWNER $DB_USER;

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE $DB_NAME TO $DB_USER;

-- Connect to database and set up extensions
\c $DB_NAME

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pg_stat_statements for query performance monitoring
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO $DB_USER;

-- Grant default privileges for future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO $DB_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO $DB_USER;

EOF

    # Save credentials to file (for later reference)
    cat > /tmp/db_credentials.txt <<EOF
Database Name: $DB_NAME
Database User: $DB_USER
Database Password: $DB_PASSWORD

Connection String:
DATABASE_URL="postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME"

Add this to your GitHub Secrets as DATABASE_URL
EOF

    log_success "Database and user created successfully"
    log_warning "Credentials saved to /tmp/db_credentials.txt"
    log_warning "Please save these credentials and delete the file!"
    cat /tmp/db_credentials.txt
}

# ==============================================================================
# 4. Configure pg_hba.conf for Security
# ==============================================================================
configure_authentication() {
    log_info "Configuring authentication..."

    # Backup original pg_hba.conf
    cp /etc/postgresql/15/main/pg_hba.conf /etc/postgresql/15/main/pg_hba.conf.backup

    # Update pg_hba.conf to allow local connections
    cat > /etc/postgresql/15/main/pg_hba.conf <<EOF
# PostgreSQL Client Authentication Configuration
# TYPE  DATABASE        USER            ADDRESS                 METHOD

# Local connections
local   all             postgres                                peer
local   all             all                                     md5

# IPv4 local connections
host    all             all             127.0.0.1/32            md5

# IPv6 local connections
host    all             all             ::1/128                 md5

EOF

    log_success "Authentication configured for local connections only"
}

# ==============================================================================
# 5. Create Backup Directory
# ==============================================================================
setup_backup_directory() {
    log_info "Setting up backup directory..."

    BACKUP_DIR="/var/backups/postgresql"
    mkdir -p $BACKUP_DIR
    chown postgres:postgres $BACKUP_DIR
    chmod 700 $BACKUP_DIR

    log_success "Backup directory created at $BACKUP_DIR"
}

# ==============================================================================
# 6. Restart PostgreSQL
# ==============================================================================
restart_postgresql() {
    log_info "Restarting PostgreSQL..."
    systemctl restart postgresql
    systemctl enable postgresql

    # Wait for PostgreSQL to be ready
    sleep 5

    if systemctl is-active --quiet postgresql; then
        log_success "PostgreSQL is running"
    else
        log_error "PostgreSQL failed to start"
        exit 1
    fi
}

# ==============================================================================
# 7. Verify Installation
# ==============================================================================
verify_installation() {
    log_info "Verifying installation..."

    # Check PostgreSQL version
    PG_VERSION=$(sudo -u postgres psql --version | awk '{print $3}')
    log_info "PostgreSQL version: $PG_VERSION"

    # Check if extensions are installed
    log_info "Checking extensions..."
    sudo -u postgres psql -d $DB_NAME -c "SELECT * FROM pg_extension;" | grep -E "uuid-ossp|pg_stat_statements"

    log_success "Installation verified successfully"
}

# ==============================================================================
# Main Installation Flow
# ==============================================================================
main() {
    echo "======================================================================"
    echo "PostgreSQL 15 Production Setup for SmartContact AI"
    echo "======================================================================"
    echo ""

    install_postgresql
    configure_postgresql
    configure_authentication
    setup_backup_directory
    restart_postgresql
    setup_database "$@"  # Pass all arguments to setup_database
    verify_installation

    echo ""
    echo "======================================================================"
    log_success "PostgreSQL setup completed successfully!"
    echo "======================================================================"
    echo ""
    log_warning "IMPORTANT NEXT STEPS:"
    echo "1. Save the database credentials from /tmp/db_credentials.txt"
    echo "2. Add DATABASE_URL to GitHub Secrets"
    echo "3. Delete /tmp/db_credentials.txt after saving credentials"
    echo "4. Run 'npm run db:push' to create schema"
    echo "5. Run 'npm run seed:prod' to add demo data"
    echo ""
    echo "To allow remote access for Drizzle Studio (via SSH tunnel):"
    echo "  ssh -L 5432:localhost:5432 user@your-ec2-ip"
    echo ""
}

# Run main installation
main "$@"
