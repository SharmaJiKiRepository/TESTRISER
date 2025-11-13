# CloudWatch Setup Guide

Complete guide to set up AWS CloudWatch for centralized logging and monitoring of your EC2 instance.

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Step 1: Create IAM Role](#step-1-create-iam-role)
- [Step 2: Attach IAM Role to EC2](#step-2-attach-iam-role-to-ec2)
- [Step 3: Install CloudWatch Agent](#step-3-install-cloudwatch-agent)
- [Step 4: View Logs in CloudWatch](#step-4-view-logs-in-cloudwatch)
- [Step 5: Create Dashboard](#step-5-create-dashboard)
- [Step 6: Set Up Alarms](#step-6-set-up-alarms)
- [Troubleshooting](#troubleshooting)

---

## Overview

### What Gets Sent to CloudWatch?

**Logs** (7 day retention):

- ✅ Backend application logs (stdout & stderr)
- ✅ Frontend application logs (stdout & stderr)
- ✅ PostgreSQL logs (queries, connections, errors)
- ✅ Nginx access logs (all HTTP requests)
- ✅ Nginx error logs
- ✅ System logs (syslog)

**Metrics** (collected every 60 seconds):

- ✅ CPU usage (idle, iowait)
- ✅ Memory usage (used %, available MB)
- ✅ Disk usage (used %, inodes)
- ✅ Disk I/O (read/write bytes, operations)
- ✅ Network (TCP connections)
- ✅ Swap usage
- ✅ Process counts (running, sleeping, dead)

### Architecture

```
┌─────────────────────────────────────────────────────┐
│              EC2 Instance                           │
│                                                     │
│  ┌──────────────────────────────────────────────┐  │
│  │  CloudWatch Agent                            │  │
│  │                                              │  │
│  │  Collects:                                   │  │
│  │  - Application logs (PM2)                    │  │
│  │  - PostgreSQL logs                           │  │
│  │  - Nginx logs                                │  │
│  │  - System metrics                            │  │
│  └───────────────────┬──────────────────────────┘  │
│                      │                             │
└──────────────────────┼─────────────────────────────┘
                       │
                       ▼
              ┌────────────────┐
              │  AWS CloudWatch│
              │                │
              │  - Log Groups  │
              │  - Metrics     │
              │  - Alarms      │
              │  - Dashboards  │
              └────────────────┘
```

---

## Prerequisites

- ✅ EC2 instance running Ubuntu
- ✅ AWS CLI installed on EC2 (optional, for testing)
- ✅ Access to AWS Console
- ✅ Permission to create IAM roles/policies

---

## Step 1: Create IAM Role

CloudWatch Agent needs permissions to send logs and metrics to CloudWatch.

### Option A: Using AWS Console (Recommended)

1. **Go to IAM Console**:
   - https://console.aws.amazon.com/iam/

2. **Create Policy**:
   - Click **Policies** → **Create policy**
   - Click **JSON** tab
   - Copy the policy from `config/cloudwatch/iam-policy.json`:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "CloudWatchAgentServerPolicy",
      "Effect": "Allow",
      "Action": [
        "cloudwatch:PutMetricData",
        "ec2:DescribeVolumes",
        "ec2:DescribeTags",
        "logs:PutLogEvents",
        "logs:CreateLogStream",
        "logs:CreateLogGroup",
        "logs:DescribeLogStreams",
        "logs:DescribeLogGroups",
        "logs:PutRetentionPolicy"
      ],
      "Resource": "*"
    },
    {
      "Sid": "CloudWatchAgentSSMPolicy",
      "Effect": "Allow",
      "Action": ["ssm:GetParameter", "ssm:PutParameter"],
      "Resource": "arn:aws:ssm:*:*:parameter/AmazonCloudWatch-*"
    }
  ]
}
```

- Click **Next: Tags** (skip)
- Click **Next: Review**
- Name: `SmartContactAI-CloudWatch-Policy`
- Click **Create policy**

3. **Create Role**:
   - Click **Roles** → **Create role**
   - Select **AWS service**
   - Choose **EC2**
   - Click **Next**

4. **Attach Policies**:
   - Search for `SmartContactAI-CloudWatch-Policy`
   - ✅ Check the box
   - Also search and attach: `CloudWatchAgentServerPolicy` (AWS managed)
   - Click **Next**

5. **Name and Create**:
   - Role name: `SmartContactAI-CloudWatch-Role`
   - Description: "Allows EC2 to send logs and metrics to CloudWatch"
   - Click **Create role**

### Option B: Using AWS CLI

```bash
# Create the policy
aws iam create-policy \
  --policy-name SmartContactAI-CloudWatch-Policy \
  --policy-document file://config/cloudwatch/iam-policy.json

# Create the role
aws iam create-role \
  --role-name SmartContactAI-CloudWatch-Role \
  --assume-role-policy-document '{
    "Version": "2012-10-17",
    "Statement": [{
      "Effect": "Allow",
      "Principal": {"Service": "ec2.amazonaws.com"},
      "Action": "sts:AssumeRole"
    }]
  }'

# Attach policies (replace ACCOUNT_ID with your AWS account ID)
aws iam attach-role-policy \
  --role-name SmartContactAI-CloudWatch-Role \
  --policy-arn arn:aws:iam::ACCOUNT_ID:policy/SmartContactAI-CloudWatch-Policy

aws iam attach-role-policy \
  --role-name SmartContactAI-CloudWatch-Role \
  --policy-arn arn:aws:iam::aws:policy/CloudWatchAgentServerPolicy
```

---

## Step 2: Attach IAM Role to EC2

### Using AWS Console

1. **Go to EC2 Console**:
   - https://console.aws.amazon.com/ec2/

2. **Select Your Instance**:
   - Find your SmartContact AI instance
   - Check the box next to it

3. **Attach Role**:
   - Click **Actions** → **Security** → **Modify IAM role**
   - Select `SmartContactAI-CloudWatch-Role`
   - Click **Update IAM role**

4. **Verify**:
   - Instance details should show IAM role: `SmartContactAI-CloudWatch-Role`

### Using AWS CLI

```bash
# Create instance profile
aws iam create-instance-profile \
  --instance-profile-name SmartContactAI-CloudWatch-Profile

# Add role to instance profile
aws iam add-role-to-instance-profile \
  --instance-profile-name SmartContactAI-CloudWatch-Profile \
  --role-name SmartContactAI-CloudWatch-Role

# Attach to EC2 instance (replace INSTANCE_ID)
aws ec2 associate-iam-instance-profile \
  --instance-id i-1234567890abcdef0 \
  --iam-instance-profile Name=SmartContactAI-CloudWatch-Profile
```

---

## Step 3: Install CloudWatch Agent

### On EC2 Instance

```bash
# 1. SSH to your EC2
ssh -i your-key.pem ubuntu@your-ec2-ip

# 2. Navigate to project
cd ~/apps/smartcontactai

# 3. Make script executable
chmod +x scripts/setup-cloudwatch.sh

# 4. Run installation (as root)
sudo ./scripts/setup-cloudwatch.sh
```

### What the Script Does

1. ✅ Checks IAM role permissions
2. ✅ Downloads CloudWatch Agent
3. ✅ Installs the agent
4. ✅ Copies configuration from `config/cloudwatch/cloudwatch-config.json`
5. ✅ Sets log file permissions
6. ✅ Starts the agent
7. ✅ Enables auto-start on boot

### Expected Output

```
======================================================================
CloudWatch Agent Setup for SmartContact AI
======================================================================

[INFO] Checking IAM role configuration...
[SUCCESS] IAM role found: SmartContactAI-CloudWatch-Role
[SUCCESS] CloudWatch permissions verified
[INFO] Installing CloudWatch Agent...
[SUCCESS] CloudWatch Agent installed successfully
[INFO] Configuring CloudWatch Agent...
[SUCCESS] Configuration file copied
[SUCCESS] CloudWatch Agent configured
[INFO] Setting up log file permissions...
[INFO] PostgreSQL log permissions updated
[INFO] Nginx log permissions updated
[INFO] Application log permissions updated
[SUCCESS] Log permissions configured
[INFO] Starting CloudWatch Agent...
[SUCCESS] CloudWatch Agent is running
[SUCCESS] CloudWatch Agent enabled for auto-start
[INFO] Verifying CloudWatch setup...
[INFO] Agent status: running
[INFO] Log streams being collected:
  - /smartcontactai/application/backend
  - /smartcontactai/application/frontend
  - /smartcontactai/postgresql
  - /smartcontactai/nginx/access
  - /smartcontactai/nginx/error
[SUCCESS] Setup verification complete

======================================================================
[SUCCESS] CloudWatch setup completed successfully!
======================================================================
```

---

## Step 4: View Logs in CloudWatch

### Using AWS Console

1. **Go to CloudWatch Console**:
   - https://console.aws.amazon.com/cloudwatch/

2. **Navigate to Logs**:
   - Click **Logs** → **Log groups** (left sidebar)

3. **Available Log Groups**:
   - `/smartcontactai/application/backend` - Backend logs
   - `/smartcontactai/application/frontend` - Frontend logs
   - `/smartcontactai/postgresql` - Database logs
   - `/smartcontactai/nginx/access` - HTTP requests
   - `/smartcontactai/nginx/error` - Nginx errors
   - `/smartcontactai/system/syslog` - System logs

4. **View Logs**:
   - Click on a log group
   - Click on log stream (shows instance ID)
   - See real-time logs!

### Search Logs

**Example: Find Errors**

```
fields @timestamp, @message
| filter @message like /ERROR/
| sort @timestamp desc
| limit 20
```

**Example: Find Slow Queries**

```
fields @timestamp, @message
| filter @message like /duration:/
| parse @message /duration: (?<duration>\d+\.\d+) ms/
| filter duration > 1000
| sort @timestamp desc
```

**Example: Count Requests by Status Code**

```
fields @timestamp, @message
| parse @message /(?<method>\S+) (?<path>\S+) .* (?<status>\d+)/
| stats count() by status
```

---

## Step 5: Create Dashboard

### Option A: Using AWS Console (Manual)

1. **Go to CloudWatch Console**:
   - Click **Dashboards** → **Create dashboard**
   - Name: `SmartContactAI`
   - Click **Create dashboard**

2. **Add Widgets**:
   - Click **Add widget**
   - Choose widget type (Line, Number, Log table, etc.)
   - Select metrics or write log queries
   - Click **Create widget**

### Option B: Using Preconfigured Dashboard

```bash
# On your local machine (where AWS CLI is configured)
cd ~/smartcontact-ai

# Create dashboard from config file
aws cloudwatch put-dashboard \
  --dashboard-name SmartContactAI \
  --dashboard-body file://config/cloudwatch/dashboard-config.json \
  --region us-east-1
```

**Note**: Update `--region` to match your EC2 region!

### Dashboard Includes

- 📊 CPU Usage
- 📊 Memory & Swap Usage
- 📊 Disk Usage
- 📊 Disk I/O
- 📊 Network Connections
- 📊 Process Status
- 📋 Recent Backend Errors
- 📋 Slow Database Queries (>1s)
- 📈 HTTP Request Count
- 📋 Recent Nginx Errors

---

## Step 6: Set Up Alarms

### Example: High CPU Alarm

1. **Go to CloudWatch Console**:
   - Click **Alarms** → **All alarms**
   - Click **Create alarm**

2. **Select Metric**:
   - Click **Select metric**
   - Choose **SmartContactAI** namespace
   - Select **CPU_IDLE**
   - Click **Select metric**

3. **Define Condition**:
   - Statistic: **Average**
   - Period: **5 minutes**
   - Threshold: **Lower than 10** (CPU idle < 10% = high usage)
   - Click **Next**

4. **Configure Actions**:
   - Create SNS topic or select existing
   - Add email for notifications
   - Click **Next**

5. **Name and Create**:
   - Name: `SmartContactAI-High-CPU`
   - Click **Create alarm**

### Recommended Alarms

1. **High CPU Usage**
   - Metric: `CPU_IDLE < 10%` for 5 minutes
   - Action: Send email notification

2. **High Memory Usage**
   - Metric: `MEMORY_USED > 85%` for 5 minutes
   - Action: Send email notification

3. **Disk Space Low**
   - Metric: `DISK_USED > 80%` for 5 minutes
   - Action: Send email notification

4. **Application Errors**
   - Metric: Log filter for "ERROR" in backend logs
   - Threshold: `> 10 errors` in 5 minutes
   - Action: Send email notification

5. **Slow Database Queries**
   - Metric: Log filter for "duration: > 1000ms"
   - Threshold: `> 5 slow queries` in 5 minutes
   - Action: Send email notification

---

## Troubleshooting

### CloudWatch Agent Not Starting

**Problem**: Agent fails to start

```bash
# Check agent status
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a query -m ec2 -c default

# Check agent logs
sudo tail -f /opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log

# Check configuration
sudo cat /opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json
```

**Common fixes**:

- Verify IAM role is attached to EC2
- Check IAM role has correct permissions
- Verify configuration file is valid JSON

### No Logs Appearing in CloudWatch

**Problem**: Logs not showing up

```bash
# 1. Check if agent is running
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a query -m ec2 -c default

# 2. Check log file permissions
ls -la /home/ubuntu/apps/smartcontactai/logs/
ls -la /var/log/postgresql/
ls -la /var/log/nginx/

# 3. Check if log files exist and have content
tail -f /home/ubuntu/apps/smartcontactai/logs/backend-out.log

# 4. Check agent can read files
sudo -u cwagent cat /home/ubuntu/apps/smartcontactai/logs/backend-out.log
```

**Fix**:

```bash
# Fix permissions
sudo chmod 755 /home/ubuntu/apps/smartcontactai/logs
sudo chmod 644 /home/ubuntu/apps/smartcontactai/logs/*.log

# Restart agent
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a stop -m ec2
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a fetch-config -m ec2 -s \
  -c file:/opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json
```

### "Access Denied" Errors

**Problem**: Permission errors in agent logs

**Fix**:

1. Check IAM role is attached: EC2 Console → Instance → Security tab
2. Verify IAM policy includes all required permissions
3. Wait 5 minutes for IAM changes to propagate
4. Restart CloudWatch agent

### Metrics Not Showing

**Problem**: Logs work but metrics don't

```bash
# Check if metrics are being collected
grep -i metric /opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log

# Test CloudWatch Metrics API access
aws cloudwatch list-metrics --namespace SmartContactAI --region us-east-1
```

**Fix**:

- Verify `cloudwatch:PutMetricData` permission in IAM role
- Check region matches your EC2 instance region
- Restart agent

### High Costs

**Problem**: CloudWatch costs are high

**Reduce costs**:

1. **Adjust retention**:
   - Change log retention from 7 days to 3 days
   - Edit `cloudwatch-config.json`, change `retention_in_days`

2. **Reduce metric frequency**:
   - Change `metrics_collection_interval` from 60 to 300 (5 minutes)
   - Edit `cloudwatch-config.json`

3. **Filter logs**:
   - Only send ERROR logs instead of all logs
   - Add filters in `cloudwatch-config.json`

---

## Command Reference

### Agent Control

```bash
# Start agent
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a fetch-config -m ec2 -s \
  -c file:/opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json

# Stop agent
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a stop -m ec2

# Check status
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a query -m ec2 -c default

# View agent logs
sudo tail -f /opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log
```

### AWS CLI

```bash
# List log groups
aws logs describe-log-groups --region us-east-1

# View log streams
aws logs describe-log-streams \
  --log-group-name /smartcontactai/application/backend \
  --region us-east-1

# Get log events
aws logs get-log-events \
  --log-group-name /smartcontactai/application/backend \
  --log-stream-name i-1234567890abcdef0/stdout \
  --region us-east-1

# List metrics
aws cloudwatch list-metrics \
  --namespace SmartContactAI \
  --region us-east-1

# Get metric statistics
aws cloudwatch get-metric-statistics \
  --namespace SmartContactAI \
  --metric-name MEMORY_USED \
  --start-time 2025-11-04T00:00:00Z \
  --end-time 2025-11-04T23:59:59Z \
  --period 3600 \
  --statistics Average \
  --region us-east-1
```

---

## Cost Estimation

### Typical Monthly Costs

**For a single EC2 instance:**

- **Logs**: ~$5-10/month
  - 5 GB ingested
  - 7 day retention
  - 10 GB scanned per month

- **Metrics**: ~$3-5/month
  - ~10 custom metrics
  - 1-minute resolution
  - 43,200 API requests/month

- **Dashboards**: $3/month
  - 1 dashboard

- **Alarms**: Free
  - First 10 alarms are free

**Total**: ~$11-18/month

### Cost Optimization

1. Increase metric collection interval (60s → 300s)
2. Reduce log retention (7 days → 3 days)
3. Filter logs before sending (only ERRORs)
4. Use metric filters instead of detailed logging

---

## Summary

✅ **Setup completed? You should have**:

1. IAM role with CloudWatch permissions
2. IAM role attached to EC2 instance
3. CloudWatch Agent installed and running
4. Logs appearing in CloudWatch Console
5. Metrics being collected
6. Dashboard created (optional)
7. Alarms configured (optional)

✅ **Where to view everything**:

- **Logs**: CloudWatch Console → Log groups
- **Metrics**: CloudWatch Console → Metrics → SmartContactAI
- **Dashboard**: CloudWatch Console → Dashboards
- **Alarms**: CloudWatch Console → Alarms

✅ **Automatic operations**:

- Logs sent in real-time
- Metrics collected every 60 seconds
- 7-day log retention (auto-delete old logs)
- Agent starts automatically on reboot

Now all your EC2 and database logs are centralized in CloudWatch! 🎉
