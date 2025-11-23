#!/bin/bash

# ==============================================================================
# SmartContact AI - Deployment Script for AWS EC2
# ==============================================================================

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Print colored messages
log_info() {
    echo -e "${GREEN}✓${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}⚠${NC} $1"
}

log_error() {
    echo -e "${RED}✗${NC} $1"
}

# ==============================================================================
# Setup Swap Memory (for memory-constrained instances)
# ==============================================================================
setup_swap() {
    log_info "Checking swap configuration..."
    if [ ! -f /swapfile ]; then
        log_warn "Swap not found. Setting up 2GB swap space..."
        sudo fallocate -l 2G /swapfile || sudo dd if=/dev/zero of=/swapfile bs=1M count=2048
        sudo chmod 600 /swapfile
        sudo mkswap /swapfile
        sudo swapon /swapfile

        # Make swap permanent
        if ! grep -q '/swapfile' /etc/fstab; then
            echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
        fi
        log_info "Swap enabled successfully"
    else
        sudo swapon /swapfile 2>/dev/null || log_info "Swap already active"
    fi
}

# ==============================================================================
# Create Required Directories
# ==============================================================================
create_directories() {
    log_info "Creating application directories..."
    mkdir -p ~/apps/testriser/backend
    mkdir -p ~/apps/testriser/frontend
    mkdir -p ~/apps/testriser/logs  # For PM2 and application logs (CloudWatch)
    mkdir -p ~/logs  # For deployment logs (CloudWatch)
}

# ==============================================================================
# Install Backend Dependencies
# ==============================================================================
install_backend_deps() {
    log_info "Installing backend dependencies..."

    # Load NVM
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    cd ~/apps/testriser/backend

    # Install ALL dependencies (including devDependencies for building)
    export NODE_OPTIONS="--max-old-space-size=2048"
    npm ci --prefer-offline --no-audit || \
    npm install --prefer-offline --no-audit

    log_info "Backend dependencies installed"
}

# ==============================================================================
# Install Frontend Dependencies
# ==============================================================================
install_frontend_deps() {
    log_info "Installing frontend dependencies..."

    # Load NVM
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    cd ~/apps/testriser/frontend

    # Install ALL dependencies (including devDependencies for building)
    export NODE_OPTIONS="--max-old-space-size=2048"
    npm ci --prefer-offline --no-audit || \
    npm install --prefer-offline --no-audit

    log_info "Frontend dependencies installed"
}

# ==============================================================================
# Build Backend Application
# ==============================================================================
build_backend() {
    cd ~/apps/testriser/backend

    # Always verify build artifacts exist
    if [ -f "dist/server.js" ]; then
        log_info "Backend already built (dist/server.js exists)"

        # But check if source is newer than build
        if [ "src/server.ts" -nt "dist/server.js" ]; then
            log_warn "Source files newer than build - rebuilding..."
        else
            log_info "✓ Skipping backend build (up to date)"
            return 0
        fi
    fi

    log_info "Building backend application..."

    # Load NVM
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    # Build TypeScript to JavaScript
    export NODE_OPTIONS="--max-old-space-size=2048"
    npm run build 2>&1 | tee /tmp/backend_build.log

    # Check build exit code using PIPESTATUS
    BUILD_EXIT_CODE=${PIPESTATUS[0]}
    if [ $BUILD_EXIT_CODE -ne 0 ]; then
        log_error "Backend build failed with exit code: $BUILD_EXIT_CODE"
        log_error "Check build log: /tmp/backend_build.log"
        cat /tmp/backend_build.log
        return 1
    fi

    # Verify dist/server.js exists
    if [ ! -f "dist/server.js" ]; then
        log_error "Backend build succeeded but dist/server.js not found!"
        log_error "Build output:"
        ls -la dist/ 2>/dev/null || echo "dist/ directory doesn't exist"
        return 1
    fi

    log_info "✓ Backend build completed: dist/server.js verified"
    return 0
}

# ==============================================================================
# Build Frontend Application
# ==============================================================================
build_frontend() {
    cd ~/apps/testriser/frontend

    # Always verify build artifacts exist
    if [ -d ".next" ] && [ -f ".next/BUILD_ID" ]; then
        log_info "Frontend already built (.next directory exists)"

        # But check if source is newer than build
        if [ "src" -nt ".next" ] || [ "package.json" -nt ".next" ]; then
            log_warn "Source files or dependencies changed - rebuilding..."
        else
            log_info "✓ Skipping frontend build (up to date)"
            return 0
        fi
    fi

    log_info "Building frontend application..."

    # Load NVM
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    # Build Next.js application
    export NODE_OPTIONS="--max-old-space-size=2048"
    npm run build 2>&1 | tee /tmp/frontend_build.log

    # Check build exit code using PIPESTATUS
    BUILD_EXIT_CODE=${PIPESTATUS[0]}
    if [ $BUILD_EXIT_CODE -ne 0 ]; then
        log_error "Frontend build failed with exit code: $BUILD_EXIT_CODE"
        log_error "Check build log: /tmp/frontend_build.log"
        cat /tmp/frontend_build.log
        return 1
    fi

    # Verify .next directory exists
    if [ ! -d ".next" ]; then
        log_error "Frontend build succeeded but .next directory not found!"
        log_error "Build output:"
        ls -la . 2>/dev/null || echo "Unable to list directory"
        return 1
    fi

    log_info "✓ Frontend build completed: .next directory verified"
    return 0
}

# ==============================================================================
# Create Database Backup
# ==============================================================================
backup_database() {
    log_info "Creating database backup..."

    # Load NVM
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    cd ~/apps/testriser/backend

    # Create backup directory if it doesn't exist
    mkdir -p ~/apps/testriser/backups/database

    # Run backup script
    if npm run db:backup 2>/dev/null; then
        log_info "Database backup completed successfully"
    else
        log_warn "Database backup failed or pg_dump not available"
        log_warn "Continuing with deployment..."
    fi
}

# ==============================================================================
# Check PostgreSQL Installation (Auto-install if needed)
# ==============================================================================
check_postgresql() {
    # Check if using remote database (Supabase, AWS RDS, etc.)
    if [[ "$DATABASE_URL" == *"supabase.com"* ]] || \
       [[ "$DATABASE_URL" == *"amazonaws.com"* ]] || \
       [[ "$DATABASE_URL" == *"rds.amazonaws.com"* ]]; then
        log_info "Using remote database (Supabase/AWS) - local PostgreSQL not required"
        return 0
    fi

    # Check if using localhost database
    if [[ "$DATABASE_URL" == *"localhost"* ]] || [[ "$DATABASE_URL" == *"127.0.0.1"* ]]; then
        if command -v psql &> /dev/null; then
            log_info "PostgreSQL is installed and configured for localhost"
            return 0
        else
            log_warn "DATABASE_URL points to localhost but PostgreSQL is not installed!"
            log_warn "Attempting automatic installation..."

            # Extract credentials from DATABASE_URL
            # Format: postgresql://user:password@localhost:5432/database
            if [[ "$DATABASE_URL" =~ postgresql://([^:]+):([^@]+)@[^/]+/([^?]+) ]]; then
                DB_USER="${BASH_REMATCH[1]}"
                DB_PASSWORD="${BASH_REMATCH[2]}"
                DB_NAME="${BASH_REMATCH[3]}"

                log_info "Extracted credentials from DATABASE_URL"
                log_info "  Database: $DB_NAME"
                log_info "  User: $DB_USER"

                if [ -f "$HOME/apps/testriser/scripts/setup-postgres.sh" ]; then
                    cd $HOME/apps/testriser/scripts
                    chmod +x setup-postgres.sh

                    # Run with auto-filled credentials (no sudo password needed on EC2)
                    log_info "Installing PostgreSQL with automatic configuration..."

                    # Pass credentials as arguments (non-interactive mode)
                    if sudo ./setup-postgres.sh "$DB_NAME" "$DB_USER" "$DB_PASSWORD" 2>&1; then
                        log_info "PostgreSQL installed successfully!"

                        # Wait a moment for service to fully start
                        sleep 5

                        # Verify PostgreSQL is running
                        if sudo systemctl is-active --quiet postgresql; then
                            log_info "PostgreSQL service is running"
                            return 0
                        else
                            log_error "PostgreSQL installed but service failed to start"
                            sudo systemctl status postgresql
                            return 1
                        fi
                    else
                        log_error "PostgreSQL installation failed"
                        log_warn "Please install manually: sudo ~/apps/testriser/scripts/setup-postgres.sh"
                        return 1
                    fi
                else
                    log_error "setup-postgres.sh not found"
                    log_warn "Install manually: sudo ~/apps/testriser/scripts/setup-postgres.sh"
                    return 1
                fi
            else
                log_error "Could not extract credentials from DATABASE_URL"
                log_warn "Install manually: sudo ~/apps/testriser/scripts/setup-postgres.sh"
                return 1
            fi
        fi
    else
        # External database that's not localhost
        log_info "Using external database - local PostgreSQL not required"
        return 0
    fi
}

# ==============================================================================
# Run Database Migrations
# ==============================================================================
run_migrations() {
    log_info "Running database migrations..."

    # Load NVM
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    cd ~/apps/testriser/backend

    # CRITICAL: Fix registration_number constraint BEFORE migration
    log_info "Pre-migration: Fixing registration_number constraint..."
    npm run fix:registration 2>&1 | tee /tmp/fix_registration.log || log_warn "Fix script not available or no users to fix"

    # Run migrations (non-interactive) - allow failure for existing schema
    log_info "Running database migrations..."
    set +e  # Temporarily disable exit on error
    timeout 300 npm run db:migrate 2>&1 | tee /tmp/migration.log
    MIGRATION_EXIT=${PIPESTATUS[0]}
    set -e  # Re-enable exit on error

    # Check migration result
    if [ $MIGRATION_EXIT -eq 0 ]; then
        log_info "Database migrations completed successfully"
    elif grep -q "already exists" /tmp/migration.log; then
        log_info "Schema already exists - migration not needed (this is OK)"
    else
        log_warn "Migration had issues but continuing - check /tmp/migration.log"
    fi

    # Always verify database health
    log_info "Verifying database schema..."
    verify_database_health || log_warn "Database verification indicates issues - check /tmp/db_health.log"
}

# ==============================================================================
# Verify Database Health
# ==============================================================================
verify_database_health() {
    log_info "Running database health check..."

    # Load NVM
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    cd ~/apps/testriser/backend

    # Run health check and capture output
    if npm run db:health 2>&1 | tee /tmp/db_health.log; then
        log_info "Database health check completed"

        # Check if database needs seeding (tables exist but no data)
        if grep -q "Tables exist but NO DATA" /tmp/db_health.log; then
            log_warn "Database has tables but no data"
            return 1  # Indicate seeding is needed
        elif grep -q "Ready and operational" /tmp/db_health.log; then
            log_info "Database is ready and operational"
            return 0  # Database is fully ready
        fi
    else
        log_warn "Database health check encountered issues"
        return 2  # Indicate problems detected
    fi
}

# ==============================================================================
# Seed Database with Demo Data (Only if empty)
# ==============================================================================
seed_database() {
    log_info "Checking if database needs seeding..."

    # Load NVM
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    cd ~/apps/testriser/backend

    # Run health check first to determine if seeding is needed
    verify_database_health
    health_status=$?

    if [ $health_status -eq 0 ]; then
        log_info "Database already seeded - skipping"
        return 0
    fi

    # Run seed script
    log_info "Seeding database with demo data..."
    if npm run seed:prod 2>&1 | tee /tmp/seed_output.log; then
        # Check if seeding was skipped or completed
        if grep -q "already seeded" /tmp/seed_output.log; then
            log_info "Database already seeded - skipping"
        elif grep -q "Seeding complete" /tmp/seed_output.log; then
            log_info "Database seeding completed successfully"

            # Show seeded credentials only on first seed
            if grep -q "Demo Credentials" /tmp/seed_output.log; then
                echo ""
                log_info "Demo credentials are ready:"
                grep -A 3 "Demo Credentials" /tmp/seed_output.log
            fi
        else
            log_info "Database seed check completed"
        fi

        # Verify seeding succeeded
        log_info "Verifying database after seeding..."
        verify_database_health
    else
        log_warn "Database seeding check failed"
        log_warn "Check logs at /tmp/seed_output.log for details"
    fi
}

# ==============================================================================
# Setup and Configure Nginx
# ==============================================================================
setup_nginx() {
    log_info "Setting up Nginx reverse proxy..."

    # Check if nginx is installed
    if ! command -v nginx &> /dev/null; then
        log_warn "Nginx not found. Installing..."
        sudo apt-get update -qq
        sudo apt-get install -y nginx
        log_info "Nginx installed successfully"
    else
        log_info "Nginx is already installed"
    fi

    # Check if testriser nginx config exists
    if [ ! -f ~/apps/testriser/config/nginx/testriser.conf ]; then
        log_error "Nginx config file not found at ~/apps/testriser/config/nginx/testriser.conf"
        return 1
    fi

    # Check if already configured (to avoid unnecessary restarts)
    if [ -L /etc/nginx/sites-enabled/testriser ] && \
       diff -q ~/apps/testriser/config/nginx/testriser.conf /etc/nginx/sites-available/testriser &>/dev/null; then
        log_info "Nginx configuration already up-to-date"
        return 0
    fi

    log_info "Deploying nginx configuration..."
    sudo cp ~/apps/testriser/config/nginx/testriser.conf /etc/nginx/sites-available/testriser

    # Create symlink if it doesn't exist
    if [ ! -L /etc/nginx/sites-enabled/testriser ]; then
        sudo ln -sf /etc/nginx/sites-available/testriser /etc/nginx/sites-enabled/testriser
        log_info "Created symlink for testriser site"
    fi

    # Remove default nginx site if it exists
    if [ -L /etc/nginx/sites-enabled/default ]; then
        sudo rm /etc/nginx/sites-enabled/default
        log_info "Removed default nginx site"
    fi

    # Test nginx configuration
    if sudo nginx -t; then
        log_info "Nginx configuration is valid"
        sudo systemctl restart nginx
        sudo systemctl enable nginx
        log_info "Nginx restarted and enabled"
    else
        log_error "Nginx configuration test failed!"
        sudo nginx -t  # Show error details
        return 1
    fi
}

# ==============================================================================
# Check CloudWatch Agent Status (Auto-install if needed)
# ==============================================================================
check_cloudwatch() {
    if command -v /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl &> /dev/null; then
        log_info "CloudWatch Agent is installed"

        # Check if running
        if /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
            -a query -m ec2 -c default 2>/dev/null | grep -q "running"; then
            log_info "CloudWatch Agent is running - logs are being sent to CloudWatch"

            # Ensure permissions are correct (in case they were missing before)
            sudo usermod -a -G adm cwagent 2>/dev/null || true
            chmod o+x $HOME 2>/dev/null || true  # Allow cwagent to traverse home directory
            chmod 755 ~/apps/testriser/logs 2>/dev/null || true
            chmod 755 ~/logs 2>/dev/null || true
            chmod 644 ~/logs/deployment-*.log 2>/dev/null || true
        else
            log_warn "CloudWatch Agent is installed but not running"
            log_info "Starting CloudWatch Agent..."

            if [ -f "$HOME/apps/testriser/scripts/setup-cloudwatch.sh" ]; then
                cd $HOME/apps/testriser/scripts
                sudo ./setup-cloudwatch.sh 2>&1 | tee ~/logs/cloudwatch-setup.log

                if /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
                    -a query -m ec2 -c default 2>/dev/null | grep -q "running"; then
                    log_info "CloudWatch Agent started successfully"

                    # Fix permissions for CloudWatch Agent
                    log_info "Configuring CloudWatch Agent permissions..."
                    sudo usermod -a -G adm cwagent 2>/dev/null || true
                    chmod o+x $HOME 2>/dev/null || true  # Allow cwagent to traverse home directory
                    chmod 755 ~/apps/testriser/logs 2>/dev/null || true
                    chmod 755 ~/logs 2>/dev/null || true
                    chmod 644 ~/logs/deployment-*.log 2>/dev/null || true
                    sudo systemctl restart amazon-cloudwatch-agent 2>/dev/null || true
                else
                    log_warn "CloudWatch Agent failed to start - check ~/logs/cloudwatch-setup.log"
                fi
            fi
        fi
    else
        log_warn "CloudWatch Agent is not installed"

        # Check if IAM role exists (required for CloudWatch)
        ROLE_NAME=$(curl -s http://169.254.169.254/latest/meta-data/iam/security-credentials/ 2>/dev/null)

        if [ -z "$ROLE_NAME" ]; then
            log_warn "No IAM role attached - CloudWatch Agent requires IAM role with CloudWatch permissions"
            log_warn "Skipping CloudWatch setup. To enable later:"
            log_warn "  1. Attach IAM role with CloudWatchAgentServerPolicy"
            log_warn "  2. Run: sudo ~/apps/testriser/scripts/setup-cloudwatch.sh"
        else
            log_info "IAM role found: $ROLE_NAME"
            log_info "Attempting automatic CloudWatch Agent installation..."

            if [ -f "$HOME/apps/testriser/scripts/setup-cloudwatch.sh" ]; then
                mkdir -p ~/logs
                cd $HOME/apps/testriser/scripts

                log_info "Installing CloudWatch Agent..."
                if sudo ./setup-cloudwatch.sh 2>&1 | tee ~/logs/cloudwatch-setup.log; then
                    log_info "CloudWatch Agent installed successfully"

                    # Fix permissions for CloudWatch Agent
                    log_info "Configuring CloudWatch Agent permissions..."

                    # Add cwagent user to adm group (for system logs)
                    sudo usermod -a -G adm cwagent 2>/dev/null || true

                    # Allow cwagent to traverse home directory
                    chmod o+x $HOME 2>/dev/null || true

                    # Ensure application log directories have proper permissions
                    chmod 755 ~/apps/testriser/logs 2>/dev/null || true
                    chmod 755 ~/logs 2>/dev/null || true

                    # Fix permissions on existing deployment logs
                    chmod 644 ~/logs/deployment-*.log 2>/dev/null || true

                    # Restart CloudWatch Agent to apply permission changes
                    sudo systemctl restart amazon-cloudwatch-agent 2>/dev/null || \
                    sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
                        -a stop -m ec2 && \
                    sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
                        -a fetch-config -m ec2 -s \
                        -c file:/opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json

                    log_info "Logs are now being sent to CloudWatch"
                else
                    log_warn "CloudWatch Agent installation failed"
                    log_warn "Check logs: ~/logs/cloudwatch-setup.log"
                    log_warn "You can install manually later: sudo ~/apps/testriser/scripts/setup-cloudwatch.sh"
                fi
            else
                log_warn "CloudWatch setup script not found"
                log_warn "Install manually: sudo ~/apps/testriser/scripts/setup-cloudwatch.sh"
            fi
        fi
    fi
}

# ==============================================================================
# Start/Restart Services with PM2
# ==============================================================================
start_services() {
    log_info "Starting services with PM2..."

    # Load NVM
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    cd ~/apps/testriser

    # Check if PM2 is installed
    if ! command -v pm2 &> /dev/null; then
        log_error "PM2 is not installed! Cannot start services."
        return 1
    fi

    # Stop existing processes (OK if this fails - means nothing running)
    pm2 delete all || true

    # Start all services using ecosystem config (MUST succeed)
    log_info "Starting applications with PM2..."
    if ! pm2 start ecosystem.config.js; then
        log_error "Failed to start services with PM2"
        return 1
    fi

    # Save PM2 process list (MUST succeed)
    if ! pm2 save; then
        log_error "Failed to save PM2 process list"
        return 1
    fi

    # Setup PM2 to start on system reboot
    log_info "Configuring PM2 startup service..."
    STARTUP_CMD=$(pm2 startup systemd -u $USER --hp $HOME 2>&1 | grep 'sudo env' || echo "")
    if [ ! -z "$STARTUP_CMD" ]; then
        log_info "Setting up PM2 startup script..."
        # Try to run startup command, but don't fail if already configured
        if eval $STARTUP_CMD 2>&1; then
            log_info "PM2 startup configured successfully"
        else
            log_warn "PM2 startup command failed - may already be configured"
        fi
    else
        log_info "PM2 startup already configured"
    fi

    # Show status (MUST succeed - verifies apps are running)
    log_info "Verifying services are running..."
    if ! pm2 status; then
        log_error "PM2 status check failed"
        return 1
    fi

    # Verify both apps are online
    if ! pm2 jlist | grep -q '"status":"online"'; then
        log_error "Apps failed to start - no online processes found"
        pm2 logs --lines 50
        return 1
    fi

    log_info "✓ All services started successfully"

    # Check CloudWatch status (non-critical)
    check_cloudwatch || log_warn "CloudWatch check had issues (non-critical)"
}

# ==============================================================================
# Auto-Install Missing Components
# ==============================================================================
auto_install_dependencies() {
    log_info "Checking server dependencies..."

    # Check if Node.js is installed
    if ! command -v node &> /dev/null; then
        log_warn "Node.js not found. Auto-installing..."

        if [ -f "$HOME/apps/testriser/scripts/setup-server.sh" ]; then
            cd $HOME/apps/testriser/scripts
            chmod +x setup-server.sh
            ./setup-server.sh
            log_info "Server setup completed"
        else
            log_error "setup-server.sh not found. Please run it manually."
            return 1
        fi
    else
        log_info "Node.js already installed: $(node --version)"
    fi

    # Load NVM after potential installation
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    # Check if PM2 is installed
    if ! command -v pm2 &> /dev/null; then
        log_warn "PM2 not found. Installing..."
        npm install -g pm2
        log_info "PM2 installed"
    else
        log_info "PM2 already installed: v$(pm2 --version)"
    fi

    # Check if Nginx is installed
    if ! command -v nginx &> /dev/null; then
        log_warn "Nginx not found. Installing..."
        sudo apt-get update -qq
        sudo apt-get install -y nginx
        sudo systemctl enable nginx
        sudo systemctl start nginx
        log_info "Nginx installed and started"
    else
        log_info "Nginx already installed"
    fi

    log_info "All dependencies verified"
}

# ==============================================================================
# Main Deployment Flow
# ==============================================================================
main() {
    log_info "Starting deployment..."

    # Auto-install missing dependencies
    auto_install_dependencies

    # Load NVM
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    # Run deployment steps
    setup_swap
    create_directories

    # Install application dependencies
    install_backend_deps
    install_frontend_deps

    # Build applications (CRITICAL - must happen before starting!)
    build_backend
    build_frontend

    # Database operations
    check_postgresql
    backup_database
    run_migrations
    seed_database

    # Setup nginx reverse proxy
    setup_nginx

    # Start application services
    start_services

    log_info "Deployment completed successfully!"
    log_info ""
    log_info "Your application is now running:"
    log_info "  - Frontend: http://localhost:3000"
    log_info "  - Backend: http://localhost:5000"
    log_info "  - Nginx: http://your-server-ip (proxies to frontend)"
    log_info ""
    log_info "Check service status: pm2 status"
    log_info "View logs: pm2 logs"
}

# Run main if script is executed directly
if [ "${BASH_SOURCE[0]}" == "${0}" ]; then
    main "$@"
fi
