#!/bin/bash

# ==============================================================================
# SmartContact AI - Server Setup Script
# ==============================================================================
# Run this script on a fresh EC2 instance to install all dependencies
#
# FEATURES:
#  - Idempotent: Safe to run multiple times
#  - Skips already-installed components
#  - Can be used to repair broken installations
#
# USAGE:
#   chmod +x setup-server.sh
#   ./setup-server.sh
#
# WHAT IT INSTALLS:
#   - System updates and essential packages
#   - NVM + Node.js 20.9.0
#   - PM2 process manager
#   - Nginx web server
#   - 2GB swap memory
#   - UFW firewall
#   - Fail2ban security
#
# SAFE TO RUN:
#   - On fresh servers (first time)
#   - On existing servers (will skip installed items)
#   - To repair broken Node.js/PM2/Nginx installations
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
    echo -e "${GREEN}✓${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}⚠${NC} $1"
}

log_error() {
    echo -e "${RED}✗${NC} $1"
}

log_section() {
    echo -e "\n${BLUE}===${NC} $1 ${BLUE}===${NC}\n"
}

# ==============================================================================
# System Update
# ==============================================================================
update_system() {
    log_section "Updating System"
    sudo apt-get update -qq
    sudo apt-get upgrade -y -qq
    log_info "System updated successfully"
}

# ==============================================================================
# Install Essential Packages
# ==============================================================================
install_essentials() {
    log_section "Installing Essential Packages"

    sudo apt-get install -y \
        build-essential \
        curl \
        wget \
        git \
        software-properties-common \
        apt-transport-https \
        ca-certificates \
        gnupg \
        lsb-release

    log_info "Essential packages installed"
}

# ==============================================================================
# Install NVM (Node Version Manager)
# ==============================================================================
install_nvm() {
    log_section "Installing NVM and Node.js"

    # Load NVM if it exists
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    # Check if NVM is installed
    if [ -d "$HOME/.nvm" ]; then
        log_warn "NVM already installed"
    else
        log_info "Installing NVM..."
        curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

        # Load NVM
        export NVM_DIR="$HOME/.nvm"
        [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

        log_info "NVM installed successfully"
    fi

    # Check if Node.js 20.9.0 is installed
    if nvm list | grep -q "v20.9.0"; then
        log_warn "Node.js 20.9.0 already installed"
        nvm use 20.9.0
    else
        log_info "Installing Node.js 20.9.0..."
        nvm install 20.9.0
        nvm use 20.9.0
        nvm alias default 20.9.0
        log_info "Node.js installed successfully"
    fi

    # Verify installation
    log_info "Node.js version: $(node --version)"
    log_info "npm version: $(npm --version)"
}

# ==============================================================================
# Install PM2 (Process Manager)
# ==============================================================================
install_pm2() {
    log_section "Installing PM2"

    # Load NVM
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    if command -v pm2 &> /dev/null; then
        log_warn "PM2 already installed: $(pm2 --version)"
    else
        log_info "Installing PM2 globally..."
        npm install -g pm2
        log_info "PM2 installed: $(pm2 --version)"
    fi

    # Configure PM2 startup
    log_info "Configuring PM2 startup..."
    pm2 startup systemd -u $USER --hp $HOME || log_warn "PM2 startup already configured"
}

# ==============================================================================
# Install Nginx
# ==============================================================================
install_nginx() {
    log_section "Installing Nginx"

    if command -v nginx &> /dev/null; then
        log_warn "Nginx already installed: $(nginx -v 2>&1)"
    else
        log_info "Installing Nginx..."
        sudo apt-get install -y nginx
        log_info "Nginx installed: $(nginx -v 2>&1)"
    fi

    # Enable and start nginx
    sudo systemctl enable nginx
    sudo systemctl start nginx

    log_info "Nginx is running"
}

# ==============================================================================
# Setup Swap Memory (2GB)
# ==============================================================================
setup_swap() {
    log_section "Setting up Swap Memory"

    if [ -f /swapfile ]; then
        log_warn "Swap file already exists"
        sudo swapon /swapfile 2>/dev/null || log_info "Swap already active"
    else
        log_info "Creating 2GB swap file..."
        sudo fallocate -l 2G /swapfile || sudo dd if=/dev/zero of=/swapfile bs=1M count=2048
        sudo chmod 600 /swapfile
        sudo mkswap /swapfile
        sudo swapon /swapfile

        # Make swap permanent
        if ! grep -q '/swapfile' /etc/fstab; then
            echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
        fi

        log_info "Swap memory configured successfully"
    fi

    # Show swap info
    free -h
}

# ==============================================================================
# Configure Firewall (UFW)
# ==============================================================================
configure_firewall() {
    log_section "Configuring Firewall"

    if command -v ufw &> /dev/null; then
        log_info "Setting up UFW firewall rules..."

        # Allow SSH
        sudo ufw allow 22/tcp comment 'SSH'

        # Allow HTTP and HTTPS
        sudo ufw allow 80/tcp comment 'HTTP'
        sudo ufw allow 443/tcp comment 'HTTPS'

        # Enable firewall (only if not already enabled)
        sudo ufw --force enable 2>/dev/null || log_info "UFW already enabled"

        log_info "Firewall configured"
        sudo ufw status
    else
        log_warn "UFW not available, skipping firewall configuration"
    fi
}

# ==============================================================================
# Create Application Directories
# ==============================================================================
create_directories() {
    log_section "Creating Application Directories"

    mkdir -p ~/apps/testriser/backend
    mkdir -p ~/apps/testriser/frontend
    mkdir -p ~/apps/testriser/config/nginx
    mkdir -p ~/logs

    log_info "Directories created at ~/apps/testriser/"
}

# ==============================================================================
# Install Security Tools (Optional)
# ==============================================================================
install_security() {
    log_section "Installing Security Tools"

    # Fail2ban for SSH protection
    if command -v fail2ban-client &> /dev/null; then
        log_warn "fail2ban already installed"
    else
        log_info "Installing fail2ban..."
        sudo apt-get install -y fail2ban
        sudo systemctl enable fail2ban
        sudo systemctl start fail2ban
        log_info "fail2ban installed and configured"
    fi
}

# ==============================================================================
# Display Summary
# ==============================================================================
display_summary() {
    log_section "Installation Summary"

    echo -e "${GREEN}✓ Server setup completed successfully!${NC}\n"

    echo "Installed Components:"
    echo "  • Node.js: $(node --version 2>/dev/null || echo 'Not found')"
    echo "  • npm: $(npm --version 2>/dev/null || echo 'Not found')"
    echo "  • PM2: $(pm2 --version 2>/dev/null || echo 'Not found')"
    echo "  • Nginx: $(nginx -v 2>&1 | cut -d'/' -f2 || echo 'Not found')"
    echo "  • Swap: $(free -h | grep Swap | awk '{print $2}')"
    echo ""

    echo "Directories:"
    echo "  • Application: ~/apps/testriser/"
    echo "  • Logs: ~/logs/"
    echo ""

    echo "Next Steps:"
    echo "  1. Configure GitHub Secrets in your repository"
    echo "  2. Push code to main branch to trigger deployment"
    echo "  3. Monitor deployment in GitHub Actions"
    echo ""

    echo "Useful Commands:"
    echo "  • Check PM2 services: pm2 status"
    echo "  • View logs: pm2 logs"
    echo "  • Check Nginx: sudo systemctl status nginx"
    echo "  • View Nginx logs: sudo tail -f /var/log/nginx/error.log"
    echo ""

    log_info "Setup complete! Server is ready for deployment."
}

# ==============================================================================
# Main Execution
# ==============================================================================
main() {
    echo -e "${BLUE}"
    echo "======================================================"
    echo "  SmartContact AI - Server Setup"
    echo "======================================================"
    echo -e "${NC}\n"

    log_warn "This script will install required dependencies for SmartContact AI"
    log_warn "Estimated time: 5-10 minutes"
    echo ""

    # Run setup steps
    update_system
    install_essentials
    install_nvm
    install_pm2
    install_nginx
    setup_swap
    create_directories
    configure_firewall
    install_security

    # Display summary
    display_summary
}

# Run main function
main "$@"
