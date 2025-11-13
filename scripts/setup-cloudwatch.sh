#!/bin/bash

# ==============================================================================
# CloudWatch Agent Setup Script for EC2
# ==============================================================================
# This script installs and configures AWS CloudWatch Agent to collect:
# - Application logs (PM2/Node.js)
# - PostgreSQL logs
# - Nginx logs
# - System metrics (CPU, memory, disk, network)
# - Custom application metrics
#
# Usage: sudo ./setup-cloudwatch.sh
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
# 1. Check IAM Role
# ==============================================================================
check_iam_role() {
    log_info "Checking IAM role configuration..."

    # Check if EC2 has an IAM role attached
    ROLE_NAME=$(curl -s http://169.254.169.254/latest/meta-data/iam/security-credentials/ 2>/dev/null)

    if [ -z "$ROLE_NAME" ]; then
        log_error "No IAM role attached to this EC2 instance!"
        echo ""
        echo "You need to attach an IAM role with CloudWatch permissions."
        echo "See docs/CLOUDWATCH_SETUP.md for instructions."
        echo ""
        exit 1
    fi

    log_success "IAM role found: $ROLE_NAME"

    # Test CloudWatch permissions
    if aws cloudwatch list-metrics --max-items 1 &>/dev/null; then
        log_success "CloudWatch permissions verified"
    else
        log_warning "CloudWatch permissions may be missing. Check IAM role policies."
    fi
}

# ==============================================================================
# 2. Install CloudWatch Agent
# ==============================================================================
install_cloudwatch_agent() {
    log_info "Installing CloudWatch Agent..."

    # Download CloudWatch agent
    wget -q https://s3.amazonaws.com/amazoncloudwatch-agent/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb

    # Install the agent
    dpkg -i -E ./amazon-cloudwatch-agent.deb

    # Clean up
    rm amazon-cloudwatch-agent.deb

    log_success "CloudWatch Agent installed successfully"
}

# ==============================================================================
# 3. Configure CloudWatch Agent
# ==============================================================================
configure_cloudwatch_agent() {
    log_info "Configuring CloudWatch Agent..."

    # Create configuration directory
    mkdir -p /opt/aws/amazon-cloudwatch-agent/etc/

    # Copy configuration file
    if [ -f ~/apps/testriser/config/cloudwatch/cloudwatch-config.json ]; then
        cp ~/apps/testriser/config/cloudwatch/cloudwatch-config.json \
           /opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json
        log_success "Configuration file copied"
    else
        log_error "Configuration file not found!"
        log_error "Expected: ~/apps/testriser/config/cloudwatch/cloudwatch-config.json"
        exit 1
    fi

    # Set proper permissions
    chown -R cwagent:cwagent /opt/aws/amazon-cloudwatch-agent/

    log_success "CloudWatch Agent configured"
}

# ==============================================================================
# 4. Configure Log File Permissions
# ==============================================================================
setup_log_permissions() {
    log_info "Setting up log file permissions..."

    # Add cwagent user to adm group (for system logs)
    usermod -a -G adm cwagent

    # PostgreSQL logs
    if [ -d /var/log/postgresql ]; then
        chmod 755 /var/log/postgresql
        chmod 644 /var/log/postgresql/*.log 2>/dev/null || true
        log_info "PostgreSQL log permissions updated"
    fi

    # Nginx logs
    if [ -d /var/log/nginx ]; then
        chmod 755 /var/log/nginx
        chmod 644 /var/log/nginx/*.log 2>/dev/null || true
        log_info "Nginx log permissions updated"
    fi

    # Application logs (PM2)
    if [ -d /home/ubuntu/apps/testriser/logs ]; then
        chmod 755 /home/ubuntu/apps/testriser/logs
        chmod 644 /home/ubuntu/apps/testriser/logs/*.log 2>/dev/null || true
        log_info "Application log permissions updated"
    fi

    log_success "Log permissions configured"
}

# ==============================================================================
# 5. Start CloudWatch Agent
# ==============================================================================
start_cloudwatch_agent() {
    log_info "Starting CloudWatch Agent..."

    # Start the agent with configuration
    /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
        -a fetch-config \
        -m ec2 \
        -s \
        -c file:/opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json

    # Wait for agent to start
    sleep 5

    # Check status
    if /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
        -a query -m ec2 -c default | grep -q "running"; then
        log_success "CloudWatch Agent is running"
    else
        log_error "CloudWatch Agent failed to start"
        exit 1
    fi

    # Enable agent to start on boot
    systemctl enable amazon-cloudwatch-agent

    log_success "CloudWatch Agent enabled for auto-start"
}

# ==============================================================================
# 6. Verify Setup
# ==============================================================================
verify_setup() {
    log_info "Verifying CloudWatch setup..."

    # Check agent status
    AGENT_STATUS=$(/opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
        -a query -m ec2 -c default | grep -o '"status":"[^"]*"' | cut -d'"' -f4)

    log_info "Agent status: $AGENT_STATUS"

    # List log groups being sent
    log_info "Log streams being collected:"
    grep -o '"log_group_name":"[^"]*"' \
        /opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json | \
        cut -d'"' -f4 | while read -r log_group; do
        echo "  - $log_group"
    done

    log_success "Setup verification complete"
}

# ==============================================================================
# 7. Create CloudWatch Dashboard
# ==============================================================================
create_dashboard() {
    log_info "CloudWatch Dashboard can be created from AWS Console"
    log_info "Or using the dashboard configuration file"

    if [ -f ~/apps/testriser/config/cloudwatch/dashboard-config.json ]; then
        log_info "Dashboard configuration available at:"
        log_info "  ~/apps/testriser/config/cloudwatch/dashboard-config.json"
        echo ""
        log_info "To create dashboard, run:"
        log_info "  aws cloudwatch put-dashboard --dashboard-name SmartContactAI \\"
        log_info "    --dashboard-body file://~/apps/testriser/config/cloudwatch/dashboard-config.json"
    fi
}

# ==============================================================================
# Main Installation Flow
# ==============================================================================
main() {
    echo "======================================================================"
    echo "CloudWatch Agent Setup for SmartContact AI"
    echo "======================================================================"
    echo ""

    check_iam_role
    install_cloudwatch_agent
    configure_cloudwatch_agent
    setup_log_permissions
    start_cloudwatch_agent
    verify_setup
    create_dashboard

    echo ""
    echo "======================================================================"
    log_success "CloudWatch setup completed successfully!"
    echo "======================================================================"
    echo ""
    log_info "What's next:"
    echo "1. Check logs in AWS Console → CloudWatch → Log groups"
    echo "2. View metrics: CloudWatch → Metrics → CWAgent"
    echo "3. Set up alarms: CloudWatch → Alarms → Create alarm"
    echo "4. Create dashboard: Use dashboard-config.json"
    echo ""
    log_info "Log groups created:"
    echo "  - /testriser/application/backend"
    echo "  - /testriser/application/frontend"
    echo "  - /testriser/postgresql"
    echo "  - /testriser/nginx/access"
    echo "  - /testriser/nginx/error"
    echo ""
    log_info "To view agent logs:"
    echo "  tail -f /opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log"
    echo ""
}

# Run main installation
main
