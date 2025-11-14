#!/bin/bash

# ==============================================================================
# Manual Database Setup Script
# ==============================================================================
# Use this script to manually initialize the database on EC2
# Run from EC2: cd ~/apps/testriser && ./scripts/manual-db-setup.sh

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}✓${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}⚠${NC} $1"
}

log_error() {
    echo -e "${RED}✗${NC} $1"
}

echo "======================================================================"
echo "Manual Database Setup for TestRiser"
echo "======================================================================"
echo ""

# Load NVM
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Navigate to backend
cd ~/apps/testriser/backend

# Check DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    if [ -f .env ]; then
        log_info "Loading DATABASE_URL from .env file..."
        export $(grep -v '^#' .env | grep DATABASE_URL | xargs)
    else
        log_error "DATABASE_URL not set and .env file not found"
        exit 1
    fi
fi

log_info "Database URL: ${DATABASE_URL//:[^:@]*@/:****@}"
echo ""

# Step 1: Check database health
log_info "Step 1: Checking database health..."
if npm run db:health 2>&1 | tee /tmp/manual_health_check.log; then
    if grep -q "Ready and operational" /tmp/manual_health_check.log; then
        echo ""
        log_info "Database is already set up and ready!"
        echo ""
        echo "You can now start the application with:"
        echo "  pm2 restart ecosystem.config.js"
        exit 0
    fi
fi

echo ""

# Step 2: Run migrations
log_info "Step 2: Running database migrations..."
echo "This will create all tables in the database..."
echo ""

if printf "n\n" | npm run db:push 2>&1 | tee /tmp/manual_migration.log; then
    log_info "Migrations completed successfully"
else
    log_error "Migrations failed! Check logs above"
    exit 1
fi

echo ""

# Step 3: Verify tables were created
log_info "Step 3: Verifying tables were created..."
if npm run db:health 2>&1 | tee /tmp/manual_verify.log; then
    if grep -q "Found" /tmp/manual_verify.log; then
        log_info "Tables created successfully"
    else
        log_error "Tables were not created"
        exit 1
    fi
fi

echo ""

# Step 4: Seed database
log_info "Step 4: Seeding database with demo data..."
if NODE_ENV=production npm run seed:prod 2>&1 | tee /tmp/manual_seed.log; then
    log_info "Database seeded successfully"

    # Show credentials
    if grep -q "Demo Credentials" /tmp/manual_seed.log; then
        echo ""
        log_info "Demo credentials:"
        grep -A 3 "Demo Credentials" /tmp/manual_seed.log
    fi
else
    log_warn "Seeding may have failed, but continuing..."
fi

echo ""

# Step 5: Final verification
log_info "Step 5: Final verification..."
if npm run db:health; then
    echo ""
    echo "======================================================================"
    log_info "Database setup completed successfully!"
    echo "======================================================================"
    echo ""
    echo "Next steps:"
    echo "  1. Restart the application: pm2 restart ecosystem.config.js"
    echo "  2. Check logs: pm2 logs"
    echo "  3. Test API: curl http://localhost:5000/health"
    echo ""
else
    log_error "Final verification failed"
    exit 1
fi
