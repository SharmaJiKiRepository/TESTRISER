#!/bin/bash

# ==============================================================================
# SmartContact AI - Rollback Script
# ==============================================================================
# This script rolls back to a previous deployment
#
# Usage:
#   ./rollback.sh                        # Rollback to previous deployment tag
#   ./rollback.sh deploy-20250104-123456 # Rollback to specific deployment tag
#   ./rollback.sh <commit-hash>          # Rollback to specific commit
#
# The script will:
#   - Show last 10 deployment tags
#   - Automatically detect previous deployment
#   - Create backup before rollback
#   - Reinstall dependencies
#   - Restart services
# ==============================================================================

set -e  # Exit on any error

# Colors for output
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

# ==============================================================================
# Get Rollback Target
# ==============================================================================
get_rollback_target() {
    # Fetch latest tags
    git fetch --tags --quiet 2>/dev/null || true

    if [ -n "$1" ]; then
        # User specified a tag or commit hash
        ROLLBACK_TO="$1"

        # Check if it's a deployment tag
        if git tag -l "deploy-*" | grep -q "^$ROLLBACK_TO$"; then
            log_info "Rolling back to deployment tag: $ROLLBACK_TO"
        else
            log_info "Rolling back to specified reference: $ROLLBACK_TO"
        fi
    else
        # Show last 10 deployment tags
        log_info "Recent deployment tags:"
        git tag -l "deploy-*" --sort=-creatordate | head -10 | while read -r tag; do
            TAG_DATE=$(echo "$tag" | sed 's/deploy-//' | sed 's/-/ /' | awk '{print $1 " " substr($2,1,2) ":" substr($2,3,2) ":" substr($2,5,2)}')
            echo "  - $tag ($TAG_DATE UTC)"
        done
        echo ""

        # Check if there's a previous deployment tag
        CURRENT_TAG=$(cat .deploy_tag 2>/dev/null || echo "")
        if [ -n "$CURRENT_TAG" ]; then
            # Get previous deployment tag
            PREV_TAG=$(git tag -l "deploy-*" --sort=-creatordate | grep -A1 "^$CURRENT_TAG$" | tail -1)

            if [ -n "$PREV_TAG" ] && [ "$PREV_TAG" != "$CURRENT_TAG" ]; then
                log_info "Current deployment: $CURRENT_TAG"
                log_info "Rolling back to previous deployment: $PREV_TAG"
                ROLLBACK_TO="$PREV_TAG"
            else
                log_warning "No previous deployment tag found"
                log_info "Rolling back to previous commit (HEAD~1)"
                ROLLBACK_TO="HEAD~1"
            fi
        else
            log_info "No deployment tag found, rolling back to previous commit"
            ROLLBACK_TO="HEAD~1"
        fi
    fi

    # Get the actual commit hash
    TARGET_COMMIT=$(git rev-parse "$ROLLBACK_TO" 2>/dev/null)

    if [ -z "$TARGET_COMMIT" ]; then
        log_error "Invalid reference: $ROLLBACK_TO"
        exit 1
    fi

    log_info "Target commit: $TARGET_COMMIT"
}

# ==============================================================================
# Show Current Status
# ==============================================================================
show_status() {
    log_info "Current deployment status:"
    echo ""

    # Current commit
    CURRENT_COMMIT=$(git rev-parse HEAD)
    CURRENT_MSG=$(git log -1 --pretty=format:"%s" HEAD)
    echo "  Current commit: $CURRENT_COMMIT"
    echo "  Message: $CURRENT_MSG"
    echo ""

    # Target commit
    TARGET_MSG=$(git log -1 --pretty=format:"%s" "$TARGET_COMMIT")
    echo "  Rollback to: $TARGET_COMMIT"
    echo "  Message: $TARGET_MSG"
    echo ""
}

# ==============================================================================
# Confirm Rollback
# ==============================================================================
confirm_rollback() {
    log_warning "This will rollback your deployment!"
    echo ""
    read -p "Are you sure you want to continue? (yes/no): " CONFIRM

    if [ "$CONFIRM" != "yes" ]; then
        log_info "Rollback cancelled"
        exit 0
    fi
}

# ==============================================================================
# Create Backup
# ==============================================================================
create_backup() {
    log_info "Creating backup of current state..."

    BACKUP_DIR=~/apps/testriser/backups/rollback-$(date +%Y%m%d-%H%M%S)
    mkdir -p "$BACKUP_DIR"

    # Backup current commit info
    git rev-parse HEAD > "$BACKUP_DIR/commit.txt"
    git log -1 --pretty=format:"%H %s" HEAD > "$BACKUP_DIR/commit-info.txt"

    # Backup database if possible
    if command -v npm &> /dev/null; then
        export NVM_DIR="$HOME/.nvm"
        [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

        cd ~/apps/testriser/backend
        if npm run db:backup 2>/dev/null; then
            log_success "Database backed up"
        else
            log_warning "Database backup skipped"
        fi
    fi

    log_success "Backup created at: $BACKUP_DIR"
}

# ==============================================================================
# Perform Rollback
# ==============================================================================
perform_rollback() {
    log_info "Performing rollback..."

    cd ~/apps/testriser

    # Stash any local changes
    if ! git diff-index --quiet HEAD --; then
        log_info "Stashing local changes..."
        git stash push -m "Auto-stash before rollback $(date +%Y%m%d-%H%M%S)"
    fi

    # Reset to target commit
    git reset --hard "$TARGET_COMMIT"

    log_success "Code rolled back to commit $TARGET_COMMIT"
}

# ==============================================================================
# Reinstall Dependencies
# ==============================================================================
reinstall_dependencies() {
    log_info "Reinstalling dependencies..."

    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    # Backend dependencies
    if [ -f ~/apps/testriser/backend/package.json ]; then
        log_info "Installing backend dependencies..."
        cd ~/apps/testriser/backend
        npm ci --omit=dev --prefer-offline --no-audit || npm install --omit=dev
    fi

    # Frontend dependencies
    if [ -f ~/apps/testriser/frontend/package.json ]; then
        log_info "Installing frontend dependencies..."
        cd ~/apps/testriser/frontend
        npm ci --omit=dev --prefer-offline --no-audit || npm install --omit=dev
    fi

    log_success "Dependencies reinstalled"
}

# ==============================================================================
# Restart Services
# ==============================================================================
restart_services() {
    log_info "Restarting services..."

    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    cd ~/apps/testriser

    # Restart PM2 services
    if command -v pm2 &> /dev/null; then
        pm2 restart all
        log_success "Services restarted"

        # Show status
        pm2 status
    else
        log_error "PM2 not found. Cannot restart services"
        exit 1
    fi
}

# ==============================================================================
# Verify Rollback
# ==============================================================================
verify_rollback() {
    log_info "Verifying rollback..."

    # Wait for services to start
    sleep 10

    # Check if services are running
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    if pm2 status | grep -q "online"; then
        log_success "Services are running"
    else
        log_error "Some services failed to start"
        pm2 status
        exit 1
    fi

    # Try health check
    log_info "Checking backend health..."
    if curl -f http://localhost:5000/health &>/dev/null; then
        log_success "Backend is healthy"
    else
        log_warning "Backend health check failed"
    fi

    log_info "Checking frontend..."
    if curl -f http://localhost:3000/ &>/dev/null; then
        log_success "Frontend is responding"
    else
        log_warning "Frontend health check failed"
    fi
}

# ==============================================================================
# Main Rollback Flow
# ==============================================================================
main() {
    echo "======================================================================"
    echo "SmartContact AI - Rollback Deployment"
    echo "======================================================================"
    echo ""

    cd ~/apps/testriser || {
        log_error "Application directory not found"
        exit 1
    }

    get_rollback_target "$1"
    show_status
    confirm_rollback
    create_backup
    perform_rollback
    reinstall_dependencies
    restart_services
    verify_rollback

    echo ""
    echo "======================================================================"
    log_success "Rollback completed successfully!"
    echo "======================================================================"
    echo ""
    log_info "Rolled back to commit: $TARGET_COMMIT"
    log_info "Backup location: $BACKUP_DIR"
    echo ""
    log_info "To revert this rollback, run:"
    echo "  git reset --hard $(cat $BACKUP_DIR/commit.txt)"
    echo ""
}

# Run main
main "$@"
