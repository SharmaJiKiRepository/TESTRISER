# CloudWatch Quick Start Guide

Fast setup guide to get CloudWatch logging working in 10 minutes.

## 🚀 What You'll Get

All EC2 and database logs automatically sent to AWS CloudWatch:

- ✅ Backend application logs
- ✅ Frontend application logs
- ✅ PostgreSQL database logs (including slow queries)
- ✅ Nginx access & error logs
- ✅ System metrics (CPU, memory, disk)

**Retention**: 7 days (auto-deleted after)
**Cost**: ~$11-18/month

---

## ⚡ Quick Setup (3 Steps)

### Step 1: Create IAM Role (5 minutes)

1. Go to AWS Console: https://console.aws.amazon.com/iam/
2. Click **Policies** → **Create policy** → **JSON** tab
3. Paste this:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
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
      "Effect": "Allow",
      "Action": ["ssm:GetParameter", "ssm:PutParameter"],
      "Resource": "arn:aws:ssm:*:*:parameter/AmazonCloudWatch-*"
    }
  ]
}
```

4. Click **Next** → Name: `SmartContactAI-CloudWatch-Policy` → **Create policy**
5. Click **Roles** → **Create role** → Select **EC2** → **Next**
6. Search and attach:
   - ✅ `SmartContactAI-CloudWatch-Policy` (your policy)
   - ✅ `CloudWatchAgentServerPolicy` (AWS managed)
7. Click **Next** → Name: `SmartContactAI-CloudWatch-Role` → **Create role**

### Step 2: Attach Role to EC2 (1 minute)

1. Go to EC2 Console: https://console.aws.amazon.com/ec2/
2. Select your SmartContact AI instance
3. **Actions** → **Security** → **Modify IAM role**
4. Select `SmartContactAI-CloudWatch-Role`
5. Click **Update IAM role**

### Step 3: Install CloudWatch Agent (2 minutes)

```bash
# SSH to your EC2
ssh -i your-key.pem ubuntu@your-ec2-ip

# Navigate to project
cd ~/apps/smartcontactai

# Run installer
sudo chmod +x scripts/setup-cloudwatch.sh
sudo ./scripts/setup-cloudwatch.sh
```

**Done!** Logs are now being sent to CloudWatch.

---

## 📊 View Your Logs

### CloudWatch Console

1. Go to: https://console.aws.amazon.com/cloudwatch/
2. Click **Logs** → **Log groups**
3. You'll see:
   - `/smartcontactai/application/backend` - Backend logs
   - `/smartcontactai/application/frontend` - Frontend logs
   - `/smartcontactai/postgresql` - Database logs
   - `/smartcontactai/nginx/access` - HTTP requests
   - `/smartcontactai/nginx/error` - Nginx errors

4. Click any log group → Click log stream → See real-time logs!

### Search Logs

Click **Logs Insights** and try these queries:

**Find Errors (Last Hour)**:

```
fields @timestamp, @message
| filter @message like /ERROR/
| sort @timestamp desc
| limit 50
```

**Find Slow Queries (>1 second)**:

```
fields @timestamp, @message
| filter @message like /duration:/
| parse @message /duration: (?<duration>\d+\.\d+) ms/
| filter duration > 1000
| sort duration desc
| limit 20
```

**HTTP Requests by Status Code**:

```
fields @timestamp, @message
| parse @message /(?<method>\S+) (?<path>\S+) .* (?<status>\d+)/
| stats count() by status
```

---

## 📈 Create Dashboard (Optional)

### Option 1: Use Preconfigured Dashboard

```bash
# On your local machine (with AWS CLI)
cd ~/smartcontact-ai

# Create dashboard
aws cloudwatch put-dashboard \
  --dashboard-name SmartContactAI \
  --dashboard-body file://config/cloudwatch/dashboard-config.json \
  --region us-east-1
```

Change `--region` to match your EC2 region!

### Option 2: Manual Dashboard

1. Go to CloudWatch → **Dashboards** → **Create dashboard**
2. Name: `SmartContactAI`
3. Add widgets for:
   - CPU Usage (metric: `SmartContactAI/CPU_IDLE`)
   - Memory Usage (metric: `SmartContactAI/MEMORY_USED`)
   - Disk Usage (metric: `SmartContactAI/DISK_USED`)
   - Recent errors (log query from above)

---

## 🔔 Set Up Alarms (Optional)

### High CPU Alert

1. CloudWatch → **Alarms** → **Create alarm**
2. **Select metric** → **SmartContactAI** → **CPU_IDLE**
3. Condition: **Lower than 10** for **5 minutes**
4. **Create new topic** → Enter your email
5. Name: `High-CPU-Alert` → **Create alarm**
6. Confirm subscription email!

### High Memory Alert

Same steps but:

- Metric: `MEMORY_USED`
- Condition: **Greater than 85** for **5 minutes**

### Disk Space Low

Same steps but:

- Metric: `DISK_USED`
- Condition: **Greater than 80** for **5 minutes**

---

## 🔧 Verify Everything Works

```bash
# Check agent status
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a query -m ec2 -c default

# Should show: "status": "running"

# Check logs are being sent
aws logs describe-log-groups --region us-east-1

# Should list all log groups
```

Generate some test logs:

```bash
# Backend test
curl http://localhost:5000/health

# Check CloudWatch Logs → /smartcontactai/nginx/access
# You should see the request!
```

---

## ❓ Troubleshooting

### "No IAM role attached"

**Fix**: Complete Step 2 - Attach IAM role to EC2

### "Permission denied" errors

**Fix**:

```bash
# Fix log permissions
sudo chmod 755 /home/ubuntu/apps/smartcontactai/logs
sudo chmod 644 /home/ubuntu/apps/smartcontactai/logs/*.log

# Restart agent
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a stop -m ec2
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl \
  -a fetch-config -m ec2 -s \
  -c file:/opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json
```

### Logs not appearing

**Fix**:

```bash
# 1. Check agent is running
sudo systemctl status amazon-cloudwatch-agent

# 2. Check agent logs
sudo tail -f /opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log

# 3. Wait 2-3 minutes for initial data
```

### Need detailed help?

See full documentation: `docs/CLOUDWATCH_SETUP.md`

---

## 💰 Cost Breakdown

**Monthly costs** for single EC2 instance:

| Service              | Usage       | Cost                 |
| -------------------- | ----------- | -------------------- |
| Log Ingestion        | ~5 GB       | ~$2.50               |
| Log Storage (7 days) | ~35 GB-days | ~$1.75               |
| Log Scanning         | ~10 GB      | ~$0.50               |
| Custom Metrics       | 10 metrics  | ~$3.00               |
| Dashboard            | 1 dashboard | $3.00                |
| Alarms               | 3-5 alarms  | Free (first 10 free) |
| **Total**            |             | **~$10-12/month**    |

### Reduce Costs?

Edit `config/cloudwatch/cloudwatch-config.json`:

**Option 1**: Reduce retention (7 days → 3 days)

```json
"retention_in_days": 3
```

Saves: ~$1/month

**Option 2**: Increase metric interval (60s → 300s)

```json
"metrics_collection_interval": 300
```

Saves: ~$2/month

**Option 3**: Only log ERRORs (not all logs)
Add filters to only send important logs.
Saves: ~$3-5/month

---

## ✅ Summary

After setup, you have:

1. ✅ All logs centralized in CloudWatch
2. ✅ 7-day retention (auto-cleanup)
3. ✅ Real-time log viewing
4. ✅ Powerful log search & filtering
5. ✅ System metrics monitoring
6. ✅ Optional dashboard & alarms
7. ✅ Cost: ~$10-12/month

**Automatic operations**:

- Logs sent every few seconds
- Metrics sent every 60 seconds
- Agent starts on reboot
- Old logs auto-deleted after 7 days

**Access anytime**:

- AWS Console → CloudWatch → Log groups
- AWS Console → CloudWatch → Metrics → SmartContactAI

🎉 Your EC2 and database logs are now in the cloud!

---

## 📚 Next Steps

- ✅ Set up alarms for critical metrics
- ✅ Create custom dashboard
- ✅ Review logs daily
- ✅ Optimize slow queries found in PostgreSQL logs
- ✅ Monitor error trends

For detailed documentation: `docs/CLOUDWATCH_SETUP.md`
