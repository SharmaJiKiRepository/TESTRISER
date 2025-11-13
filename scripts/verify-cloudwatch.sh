#!/bin/bash

# ==============================================================================
# CloudWatch Verification and Troubleshooting Script
# ==============================================================================
# This script checks CloudWatch Agent setup and diagnoses issues
#
# Usage: ./verify-cloudwatch.sh
# ==============================================================================

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Status tracking
ISSUES_FOUND=0

log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[✓]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[⚠]${NC} $1"
    ISSUES_FOUND=$((ISSUES_FOUND + 1))
}

log_error() {
    echo -e "${RED}[✗]${NC} $1"
    ISSUES_FOUND=$((ISSUES_FOUND + 1))
}

echo "======================================================================"
echo "CloudWatch Verification and Troubleshooting"
echo "======================================================================"
echo ""

# ==============================================================================
# 1. Check IAM Role
# ==============================================================================
log_info "1. Checking IAM Role..."
ROLE_NAME=$(curl -s http://169.254.169.254/latest/meta-data/iam/security-credentials/ 2>/dev/null)

if [ -z "$ROLE_NAME" ]; then
    log_error "No IAM role attached to EC2 instance!"
    echo "   Solution: Attach an IAM role with CloudWatch permissions"
    echo "   See: config/cloudwatch/iam-policy.json"
else
    log_success "IAM role attached: $ROLE_NAME"

    # Test CloudWatch permissions
    if aws cloudwatch list-metrics --max-items 1 &>/dev/null; then
        log_success "CloudWatch write permissions verified"
    else
        log_error "CloudWatch permissions missing or insufficient"
        echo "   Solution: Add CloudWatchAgentServerPolicy to IAM role"
    fi

    # Test CloudWatch Logs permissions
    if aws logs describe-log-groups --limit 1 &>/dev/null; then
        log_success "CloudWatch Logs permissions verified"
    else
        log_error "CloudWatch Logs permissions missing"
        echo "   Solution: Add logs:* permissions to IAM role"
    fi
fi

echo ""

# ==============================================================================
# 2. Check CloudWatch Agent Installation
# ==============================================================================
log_info "2. Checking CloudWatch Agent installation..."

if [ -f /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl ]; then
    log_success "CloudWatch Agent is installed"

    # Check agent version
    VERSION=$(/opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a query -m ec2 -c default 2>&1 | grep -o '"version":"[^"]*"' | cut -d'"' -f4)
    if [ -n "$VERSION" ]; then
        echo "   Version: $VERSION"
    fi
else
    log_error "CloudWatch Agent not installed"
    echo "   Solution: Run 'sudo ~/smartcontact-ai/scripts/setup-cloudwatch.sh'"
fi

echo ""

# ==============================================================================
# 3. Check Agent Configuration
# ==============================================================================
log_info "3. Checking CloudWatch Agent configuration..."

CONFIG_FILE="/opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json"
if [ -f "$CONFIG_FILE" ]; then
    log_success "Configuration file exists: $CONFIG_FILE"

    # Validate JSON
    if python3 -m json.tool "$CONFIG_FILE" &>/dev/null; then
        log_success "Configuration is valid JSON"
    else
        log_error "Configuration has JSON syntax errors"
        echo "   Solution: Check $CONFIG_FILE for syntax errors"
    fi

    # Check log file paths in config
    echo "   Configured log files:"
    grep '"file_path"' "$CONFIG_FILE" | cut -d'"' -f4 | while read -r logfile; do
        if ls $logfile &>/dev/null; then
            echo "     ✓ $logfile (exists)"
        else
            echo "     ✗ $logfile (NOT FOUND)"
        fi
    done
else
    log_error "Configuration file not found"
    echo "   Solution: Run 'sudo ~/smartcontact-ai/scripts/setup-cloudwatch.sh'"
fi

echo ""

# ==============================================================================
# 4. Check Agent Running Status
# ==============================================================================
log_info "4. Checking CloudWatch Agent status..."

if command -v /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl &>/dev/null; then
    STATUS=$(/opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a query -m ec2 -c default 2>&1)

    if echo "$STATUS" | grep -q '"status":"running"'; then
        log_success "CloudWatch Agent is RUNNING"
    else
        log_error "CloudWatch Agent is NOT running"
        echo "   Current status: $(echo "$STATUS" | grep -o '"status":"[^"]*"' | cut -d'"' -f4)"
        echo "   Solution: sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a start -m ec2 -c file:$CONFIG_FILE"
    fi

    # Check for recent errors in agent logs
    AGENT_LOG="/opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log"
    if [ -f "$AGENT_LOG" ]; then
        RECENT_ERRORS=$(tail -100 "$AGENT_LOG" | grep -i "error" | wc -l)
        if [ "$RECENT_ERRORS" -gt 0 ]; then
            log_warning "Found $RECENT_ERRORS error(s) in agent logs"
            echo "   View logs: tail -50 $AGENT_LOG"
            echo "   Recent errors:"
            tail -100 "$AGENT_LOG" | grep -i "error" | tail -3 | sed 's/^/     /'
        else
            log_success "No recent errors in agent logs"
        fi
    fi
else
    log_error "CloudWatch Agent control binary not found"
fi

echo ""

# ==============================================================================
# 5. Check Log Files Existence
# ==============================================================================
log_info "5. Checking application log files..."

# Check application logs directory
if [ -d ~/apps/testriser/logs ]; then
    log_success "Application logs directory exists: ~/apps/testriser/logs"

    # Check specific log files
    for logfile in backend-out.log backend-error.log frontend-out.log frontend-error.log; do
        if [ -f ~/apps/testriser/logs/$logfile ]; then
            SIZE=$(du -h ~/apps/testriser/logs/$logfile | cut -f1)
            log_success "$logfile exists (${SIZE})"
        else
            log_warning "$logfile does not exist yet"
            echo "   Will be created when services start"
        fi
    done
else
    log_error "Application logs directory not found: ~/apps/testriser/logs"
    echo "   Solution: mkdir -p ~/apps/testriser/logs"
fi

# Check deployment logs directory
if [ -d ~/logs ]; then
    log_success "Deployment logs directory exists: ~/logs"

    DEPLOY_LOGS=$(ls -1 ~/logs/deployment-*.log 2>/dev/null | wc -l)
    if [ "$DEPLOY_LOGS" -gt 0 ]; then
        log_success "Found $DEPLOY_LOGS deployment log file(s)"
    else
        log_warning "No deployment logs found yet"
        echo "   Will be created on next deployment"
    fi
else
    log_warning "Deployment logs directory not found: ~/logs"
    echo "   Solution: mkdir -p ~/logs"
fi

echo ""

# ==============================================================================
# 6. Check Log File Permissions
# ==============================================================================
log_info "6. Checking log file permissions..."

# Check if cwagent user exists
if id cwagent &>/dev/null; then
    log_success "CloudWatch Agent user 'cwagent' exists"

    # Check if cwagent can read log files
    if [ -d ~/apps/testriser/logs ]; then
        if sudo -u cwagent test -r ~/apps/testriser/logs/ 2>/dev/null; then
            log_success "cwagent can read application logs directory"
        else
            log_error "cwagent cannot read application logs directory"
            echo "   Solution: sudo chmod 755 ~/apps/testriser/logs"
        fi
    fi

    # Check adm group membership (for system logs)
    if groups cwagent | grep -q adm; then
        log_success "cwagent is in 'adm' group (can read system logs)"
    else
        log_warning "cwagent not in 'adm' group"
        echo "   Solution: sudo usermod -a -G adm cwagent"
    fi
else
    log_warning "CloudWatch Agent user 'cwagent' not found"
    echo "   Created automatically when agent is installed"
fi

echo ""

# ==============================================================================
# 7. Check CloudWatch Log Groups
# ==============================================================================
log_info "7. Checking CloudWatch Log Groups in AWS..."

if command -v aws &>/dev/null; then
    # List log groups
    LOG_GROUPS=$(aws logs describe-log-groups --log-group-name-prefix "/testriser" --query 'logGroups[*].logGroupName' --output text 2>/dev/null)

    if [ -n "$LOG_GROUPS" ]; then
        log_success "Found CloudWatch Log Groups:"
        for group in $LOG_GROUPS; do
            # Get latest log stream time
            LATEST=$(aws logs describe-log-streams --log-group-name "$group" --order-by LastEventTime --descending --max-items 1 --query 'logStreams[0].lastEventTimestamp' --output text 2>/dev/null)

            if [ -n "$LATEST" ] && [ "$LATEST" != "None" ]; then
                LAST_TIME=$(date -d @$((LATEST / 1000)) '+%Y-%m-%d %H:%M:%S' 2>/dev/null || echo "recently")
                echo "     ✓ $group (last event: $LAST_TIME)"
            else
                echo "     ○ $group (no events yet)"
            fi
        done
    else
        log_warning "No CloudWatch Log Groups found with prefix '/testriser'"
        echo "   Log groups are created automatically when agent sends first log"
        echo "   If agent is running, logs should appear within 1-2 minutes"
    fi
else
    log_warning "AWS CLI not installed, cannot check log groups"
    echo "   Install: sudo apt-get install awscli"
fi

echo ""

# ==============================================================================
# 8. Check PM2 Status
# ==============================================================================
log_info "8. Checking PM2 status (log source)..."

if command -v pm2 &>/dev/null; then
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

    if pm2 list 2>/dev/null | grep -q "online"; then
        log_success "PM2 services are running"
        pm2 list
    else
        log_warning "No PM2 services running"
        echo "   Services will create logs when started"
    fi
else
    log_warning "PM2 not found"
fi

echo ""

# ==============================================================================
# Summary and Recommendations
# ==============================================================================
echo "======================================================================"
echo "Summary"
echo "======================================================================"

if [ $ISSUES_FOUND -eq 0 ]; then
    log_success "No issues found! CloudWatch should be working correctly."
    echo ""
    echo "If logs still don't appear:"
    echo "  1. Wait 2-3 minutes for initial sync"
    echo "  2. Check agent logs: tail -f /opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log"
    echo "  3. Restart agent: sudo systemctl restart amazon-cloudwatch-agent"
else
    log_warning "Found $ISSUES_FOUND issue(s) that need attention"
    echo ""
    echo "To fix CloudWatch setup:"
    echo "  1. Review errors above"
    echo "  2. Run: sudo ~/smartcontact-ai/scripts/setup-cloudwatch.sh"
    echo "  3. Ensure IAM role has CloudWatch permissions"
    echo "  4. Check: /opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log"
fi

echo ""
echo "Useful commands:"
echo "  View agent status: sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a query -m ec2 -c default"
echo "  Start agent: sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a start -m ec2 -c file:$CONFIG_FILE"
echo "  Stop agent: sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a stop -m ec2"
echo "  View agent logs: tail -f /opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log"
echo "  List log groups: aws logs describe-log-groups --log-group-name-prefix '/testriser'"
echo ""
