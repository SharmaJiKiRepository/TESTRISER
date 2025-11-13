#!/bin/bash

# ==============================================================================
# Quick Fix for Deployment Log Permissions
# ==============================================================================
# This script fixes permissions for deployment logs and verifies CloudWatch can read them
#
# Usage: ./fix-deployment-logs.sh
# ==============================================================================

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo "======================================================================"
echo "Deployment Logs - Quick Fix and Verification"
echo "======================================================================"
echo ""

# 1. Check if deployment logs exist
echo -e "${BLUE}[1] Checking for deployment logs...${NC}"
if ls ~/logs/deployment-*.log 1> /dev/null 2>&1; then
    COUNT=$(ls -1 ~/logs/deployment-*.log | wc -l)
    echo -e "${GREEN}✓${NC} Found $COUNT deployment log file(s):"
    ls -lh ~/logs/deployment-*.log | awk '{print "   " $9 " (" $5 ")"}'
else
    echo -e "${YELLOW}⚠${NC} No deployment logs found"
    echo "   Logs will be created on next deployment"
fi
echo ""

# 2. Check current permissions
echo -e "${BLUE}[2] Current permissions:${NC}"
if [ -d ~/logs ]; then
    echo "   Directory: $(ls -ld ~/logs | awk '{print $1 " " $3 ":" $4}')"
    if ls ~/logs/deployment-*.log 1> /dev/null 2>&1; then
        ls -l ~/logs/deployment-*.log | awk '{print "   " $9 ": " $1 " " $3 ":" $4}'
    fi
else
    echo "   ~/logs directory does not exist"
fi
echo ""

# 3. Fix permissions
echo -e "${BLUE}[3] Fixing permissions...${NC}"
mkdir -p ~/logs
chmod 755 ~/logs
if ls ~/logs/deployment-*.log 1> /dev/null 2>&1; then
    chmod 644 ~/logs/deployment-*.log
    echo -e "${GREEN}✓${NC} Fixed permissions on deployment logs"
else
    echo -e "${YELLOW}⚠${NC} No logs to fix (will be correct on next deployment)"
fi
echo ""

# 4. Verify CloudWatch Agent can read
echo -e "${BLUE}[4] Verifying CloudWatch Agent access...${NC}"
if id cwagent &>/dev/null; then
    if sudo -u cwagent test -r ~/logs/ 2>/dev/null; then
        echo -e "${GREEN}✓${NC} cwagent user CAN read ~/logs directory"

        if ls ~/logs/deployment-*.log 1> /dev/null 2>&1; then
            if sudo -u cwagent test -r ~/logs/deployment-*.log 2>/dev/null; then
                echo -e "${GREEN}✓${NC} cwagent user CAN read deployment log files"
            else
                echo -e "${YELLOW}⚠${NC} cwagent user CANNOT read deployment log files"
            fi
        fi
    else
        echo -e "${YELLOW}⚠${NC} cwagent user CANNOT read ~/logs directory"
        echo "   Run: chmod 755 ~/logs"
    fi
else
    echo -e "${YELLOW}⚠${NC} cwagent user not found (CloudWatch Agent may not be installed)"
fi
echo ""

# 5. Check CloudWatch Agent status
echo -e "${BLUE}[5] CloudWatch Agent status:${NC}"
if command -v /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl &>/dev/null; then
    STATUS=$(/opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a query -m ec2 -c default 2>&1)

    if echo "$STATUS" | grep -q '"status":"running"'; then
        echo -e "${GREEN}✓${NC} CloudWatch Agent is RUNNING"

        # Restart to pick up new log files
        echo ""
        echo -e "${BLUE}[6] Restarting CloudWatch Agent...${NC}"
        sudo systemctl restart amazon-cloudwatch-agent
        sleep 2

        if /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a query -m ec2 -c default 2>&1 | grep -q '"status":"running"'; then
            echo -e "${GREEN}✓${NC} CloudWatch Agent restarted successfully"
        else
            echo -e "${YELLOW}⚠${NC} CloudWatch Agent failed to restart"
        fi
    else
        echo -e "${YELLOW}⚠${NC} CloudWatch Agent is NOT running"
        echo "   Start it with: sudo systemctl start amazon-cloudwatch-agent"
    fi
else
    echo -e "${YELLOW}⚠${NC} CloudWatch Agent not installed"
fi
echo ""

# 6. Check CloudWatch Log Groups
echo -e "${BLUE}[7] Checking CloudWatch Log Groups...${NC}"
if command -v aws &>/dev/null; then
    DEPLOYMENT_GROUP=$(aws logs describe-log-groups --log-group-name-prefix "/testriser/deployment" --query 'logGroups[*].logGroupName' --output text 2>/dev/null)

    if [ -n "$DEPLOYMENT_GROUP" ]; then
        echo -e "${GREEN}✓${NC} Deployment log group exists: $DEPLOYMENT_GROUP"

        # Check for log streams
        STREAMS=$(aws logs describe-log-streams --log-group-name "$DEPLOYMENT_GROUP" --order-by LastEventTime --descending --max-items 3 --query 'logStreams[*].logStreamName' --output text 2>/dev/null)

        if [ -n "$STREAMS" ]; then
            echo -e "${GREEN}✓${NC} Found log streams:"
            for stream in $STREAMS; do
                LATEST=$(aws logs describe-log-streams --log-group-name "$DEPLOYMENT_GROUP" --log-stream-name-prefix "$stream" --query 'logStreams[0].lastEventTimestamp' --output text 2>/dev/null)
                if [ -n "$LATEST" ] && [ "$LATEST" != "None" ]; then
                    LAST_TIME=$(date -d @$((LATEST / 1000)) '+%Y-%m-%d %H:%M:%S' 2>/dev/null || echo "recently")
                    echo "     • $stream (last event: $LAST_TIME)"
                else
                    echo "     • $stream (no events)"
                fi
            done
        else
            echo -e "${YELLOW}⚠${NC} No log streams found yet (wait 1-2 minutes after restart)"
        fi
    else
        echo -e "${YELLOW}⚠${NC} Deployment log group not found: /testriser/deployment"
        echo "   It will be created automatically when CloudWatch Agent sends first log"
        echo "   Wait 1-2 minutes after restart, then check again"
    fi

    echo ""
    echo "All log groups:"
    aws logs describe-log-groups --log-group-name-prefix "/testriser" --query 'logGroups[*].logGroupName' --output text 2>/dev/null | tr '\t' '\n' | sed 's/^/   • /'
else
    echo -e "${YELLOW}⚠${NC} AWS CLI not available"
fi
echo ""

# Summary
echo "======================================================================"
echo "Summary"
echo "======================================================================"
echo ""
echo "Next steps:"
echo "  1. Wait 1-2 minutes for CloudWatch Agent to sync"
echo "  2. Check CloudWatch Console for /testriser/deployment log group"
echo "  3. Run a deployment to create new logs with correct permissions"
echo ""
echo "To view agent logs:"
echo "  tail -f /opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log"
echo ""
echo "To check log groups via CLI:"
echo "  aws logs describe-log-groups --log-group-name-prefix '/testriser'"
echo ""
