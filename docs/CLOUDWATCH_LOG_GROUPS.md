# CloudWatch Log Groups - Reference Guide

This document describes all CloudWatch log groups for SmartContact AI, their purposes, and useful queries for monitoring and troubleshooting.

## Table of Contents

- [Log Groups Overview](#log-groups-overview)
- [Application Logs](#application-logs)
- [System Logs](#system-logs)
- [Web Server Logs](#web-server-logs)
- [Deployment Logs](#deployment-logs)
- [Sample CloudWatch Insights Queries](#sample-cloudwatch-insights-queries)
- [Common Troubleshooting Scenarios](#common-troubleshooting-scenarios)

---

## Log Groups Overview

SmartContact AI uses 7 CloudWatch log groups organized by service type:

| Log Group                              | Purpose                           | Retention | Sources           |
| -------------------------------------- | --------------------------------- | --------- | ----------------- |
| `/smartcontactai/application/backend`  | Backend Node.js application logs  | 7 days    | PM2 stdout/stderr |
| `/smartcontactai/application/frontend` | Frontend Next.js application logs | 7 days    | PM2 stdout/stderr |
| `/smartcontactai/deployment`           | Deployment process logs           | 14 days   | GitHub Actions    |
| `/smartcontactai/nginx/access`         | HTTP request access logs          | 7 days    | Nginx             |
| `/smartcontactai/nginx/error`          | Nginx error logs                  | 7 days    | Nginx             |
| `/smartcontactai/postgresql`           | Database server logs              | 7 days    | PostgreSQL        |
| `/smartcontactai/system/syslog`        | System-level events               | 3 days    | Ubuntu syslog     |

---

## Application Logs

### 📦 `/smartcontactai/application/backend`

**Purpose**: Captures all backend API server logs including requests, errors, database operations, and business logic.

**What You'll Find**:

- API request/response logs
- Authentication events
- Database query errors
- Business logic errors
- Server startup/shutdown events
- Unhandled exceptions

**Log Streams**:

- `{instance_id}/stdout` - Standard output (info, debug logs)
- `{instance_id}/stderr` - Error output (errors, warnings)

**Sample Queries**:

```sql
-- Find all error logs in the last hour
fields @timestamp, @message
| filter @message like /error|Error|ERROR/
| sort @timestamp desc
| limit 100

-- Find API endpoint errors
fields @timestamp, @message
| filter @message like /POST|GET|PUT|DELETE/
| filter @message like /error|500|400/
| sort @timestamp desc

-- Monitor authentication failures
fields @timestamp, @message
| filter @message like /authentication|login|unauthorized|401/
| sort @timestamp desc

-- Database connection errors
fields @timestamp, @message
| filter @message like /database|postgres|connection/
| filter @message like /error|failed/
| sort @timestamp desc

-- Count errors by type
fields @timestamp, @message
| filter @message like /error/i
| parse @message /(?<errorType>Error|Exception): (?<errorMsg>.*)/
| stats count() by errorType
| sort count desc
```

---

### 🎨 `/smartcontactai/application/frontend`

**Purpose**: Captures frontend Next.js application logs including SSR rendering, API calls, and client-side errors.

**What You'll Find**:

- Next.js server-side rendering logs
- API fetch requests
- Page rendering errors
- Build warnings
- Server startup events

**Log Streams**:

- `{instance_id}/stdout` - Standard output
- `{instance_id}/stderr` - Error output

**Sample Queries**:

```sql
-- Find frontend errors
fields @timestamp, @message
| filter @message like /error|Error|failed/
| sort @timestamp desc
| limit 50

-- Monitor page render times
fields @timestamp, @message
| filter @message like /rendered|page/
| sort @timestamp desc

-- Next.js compilation warnings
fields @timestamp, @message
| filter @message like /warning|Warning|deprecated/
| sort @timestamp desc

-- API call failures
fields @timestamp, @message
| filter @message like /fetch|api/i
| filter @message like /error|failed|timeout/
| sort @timestamp desc
```

---

## System Logs

### 🗄️ `/smartcontactai/postgresql`

**Purpose**: PostgreSQL database server logs including queries, connections, and database errors.

**What You'll Find**:

- Database startup/shutdown
- Connection attempts
- Slow queries
- Lock waits
- Constraint violations
- Database errors

**Sample Queries**:

```sql
-- Find database errors
fields @timestamp, @message
| filter @message like /ERROR|FATAL|PANIC/
| sort @timestamp desc

-- Monitor slow queries
fields @timestamp, @message
| filter @message like /duration:/
| parse @message "duration: * ms" as duration
| filter duration > 1000
| sort duration desc

-- Connection issues
fields @timestamp, @message
| filter @message like /connection|authenticate|role/
| filter @message like /error|failed/
| sort @timestamp desc

-- Deadlock detection
fields @timestamp, @message
| filter @message like /deadlock/
| sort @timestamp desc

-- Track active connections
fields @timestamp, @message
| filter @message like /connection authorized|connection received/
| stats count() by bin(5m)
```

---

### 🖥️ `/smartcontactai/system/syslog`

**Purpose**: System-level events from Ubuntu including service management, security events, and system errors.

**What You'll Find**:

- Service starts/stops (systemd)
- System authentication events
- Disk space warnings
- Kernel messages
- Cron job execution
- System security events

**Sample Queries**:

```sql
-- Service restarts
fields @timestamp, @message
| filter @message like /systemd|service/
| filter @message like /started|stopped|failed/
| sort @timestamp desc

-- SSH login attempts
fields @timestamp, @message
| filter @message like /sshd|ssh/
| filter @message like /accepted|failed|invalid/
| sort @timestamp desc

-- Disk space warnings
fields @timestamp, @message
| filter @message like /disk|space|filesystem/
| sort @timestamp desc

-- System errors
fields @timestamp, @message
| filter @message like /error|critical|alert/
| sort @timestamp desc

-- Monitor system reboots
fields @timestamp, @message
| filter @message like /reboot|shutdown|startup/
| sort @timestamp desc
```

---

## Web Server Logs

### 🌐 `/smartcontactai/nginx/access`

**Purpose**: HTTP access logs for all incoming requests to your application.

**What You'll Find**:

- All HTTP requests
- Response status codes
- Request duration
- Client IP addresses
- User agents
- Requested URLs

**Sample Queries**:

```sql
-- Top 10 most requested URLs
fields @timestamp, @message
| parse @message '* - - [*] "*" * * "*" "*"' as ip, timestamp, request, status, bytes, referer, user_agent
| parse request "* * *" as method, url, protocol
| stats count() by url
| sort count desc
| limit 10

-- 4xx and 5xx errors
fields @timestamp, @message
| parse @message '* - - [*] "*" * *' as ip, timestamp, request, status, bytes
| filter status >= 400
| stats count() by status
| sort count desc

-- Response time analysis
fields @timestamp, @message
| parse @message '* * *' as ip, status, response_time
| filter response_time > 1.0
| stats avg(response_time), max(response_time), min(response_time)

-- Track unique visitors
fields @timestamp, @message
| parse @message '* - -' as ip
| stats count_distinct(ip) as unique_visitors by bin(1h)

-- Monitor API endpoints
fields @timestamp, @message
| parse @message '"* /api/* *"' as method, endpoint, protocol
| stats count() by endpoint
| sort count desc

-- Identify bot traffic
fields @timestamp, @message
| parse @message '"*"' as user_agent
| filter user_agent like /bot|crawler|spider/i
| stats count() by user_agent
```

---

### ⚠️ `/smartcontactai/nginx/error`

**Purpose**: Nginx web server errors including connection issues, upstream failures, and configuration problems.

**What You'll Find**:

- Connection timeouts
- Upstream (backend) errors
- SSL/TLS errors
- Configuration errors
- Resource limits hit
- Client connection issues

**Sample Queries**:

```sql
-- All nginx errors
fields @timestamp, @message
| filter @message like /error|emerg|alert|crit/
| sort @timestamp desc

-- Upstream connection failures
fields @timestamp, @message
| filter @message like /upstream/
| filter @message like /failed|timeout|refused/
| sort @timestamp desc

-- SSL/TLS errors
fields @timestamp, @message
| filter @message like /SSL|TLS|certificate/
| sort @timestamp desc

-- Rate limiting events
fields @timestamp, @message
| filter @message like /limiting/
| sort @timestamp desc

-- Count errors by type
fields @timestamp, @message
| parse @message /\[(?<level>.*?)\].*(?<errorType>upstream|connect|timeout|failed)/
| stats count() by errorType
| sort count desc
```

---

## Deployment Logs

### 🚀 `/smartcontactai/deployment`

**Purpose**: Complete audit trail of all deployment activities via GitHub Actions.

**What You'll Find**:

- Deployment start/end times
- Git commit information
- What changed (backend/frontend/config)
- Database migration results
- Service restart status
- CloudWatch Agent status
- Deployment success/failure

**Retention**: 14 days (longest retention for audit purposes)

**Log Stream**: `{instance_id}/deployment`

**Sample Queries**:

```sql
-- Recent deployments
fields @timestamp, @message
| filter @message like /Deployment Started|Deployment Completed/
| sort @timestamp desc
| limit 20

-- Failed deployments
fields @timestamp, @message
| filter @message like /failed|error|ERROR/
| filter @message like /deployment/i
| sort @timestamp desc

-- Track deployment duration
fields @timestamp, @message
| filter @message like /Deployment Started/
| parse @message "[*] Deployment Started" as start_time
| stats count() by bin(1d)

-- Database migration issues
fields @timestamp, @message
| filter @message like /migration|db:push/
| filter @message like /error|failed/
| sort @timestamp desc

-- Which components were deployed
fields @timestamp, @message
| filter @message like /Backend changed|Frontend changed|Nginx changed/
| sort @timestamp desc

-- Monitor service restarts
fields @timestamp, @message
| filter @message like /PM2|services/
| filter @message like /started|restarted|stopped/
| sort @timestamp desc

-- CloudWatch Agent setup
fields @timestamp, @message
| filter @message like /CloudWatch Agent/
| sort @timestamp desc

-- Deployment frequency by day
fields @timestamp
| filter @message like /Deployment Started/
| stats count() as deployments by bin(1d)
```

---

## Sample CloudWatch Insights Queries

### Cross-Log Group Queries

#### 1. Correlate Application Errors with Nginx Errors

```sql
-- Query /smartcontactai/application/backend and /smartcontactai/nginx/error together
fields @timestamp, @logStream, @message
| filter @message like /error|Error|ERROR/
| sort @timestamp desc
| limit 50
```

#### 2. Full Request Trace (Nginx → Backend → Database)

```sql
-- First, get request ID from nginx access log
-- Then search in backend logs
-- Then check postgres logs for queries

-- Step 1: Find the request in nginx access
-- Note the timestamp

-- Step 2: Query backend logs around that time
fields @timestamp, @message
| filter @timestamp > 1699123400000 and @timestamp < 1699123460000
| sort @timestamp asc

-- Step 3: Check postgres logs for that timeframe
```

#### 3. System Health Dashboard Query

```sql
-- Error rate across all services
fields @timestamp, @logStream
| filter @message like /error|Error|ERROR/
| stats count() as error_count by @logStream, bin(5m)
```

---

## Common Troubleshooting Scenarios

### Scenario 1: Application is Down

**Check order**:

1. System logs for service status
2. Application logs for startup errors
3. Nginx error logs for upstream failures

```sql
-- 1. Check if services are running (syslog)
fields @timestamp, @message
| filter @message like /pm2|node|systemd/
| filter @message like /started|stopped|failed/
| sort @timestamp desc
| limit 20

-- 2. Check backend startup (backend logs)
fields @timestamp, @message
| filter @message like /server|listening|started/
| sort @timestamp desc
| limit 10

-- 3. Check nginx upstream (nginx error)
fields @timestamp, @message
| filter @message like /upstream/
| sort @timestamp desc
| limit 20
```

### Scenario 2: Slow Performance

```sql
-- Check nginx response times
fields @timestamp, @message
| parse @message '* * * *' as ip, status, response_time, request
| filter response_time > 2.0
| stats avg(response_time), p50(response_time), p95(response_time), p99(response_time)

-- Check for slow database queries
fields @timestamp, @message
| filter @message like /duration:/
| parse @message "duration: * ms" as duration
| filter duration > 500
| sort duration desc
| limit 20
```

### Scenario 3: Database Connection Issues

```sql
-- Check backend database errors
fields @timestamp, @message
| filter @message like /database|postgres|connection/
| filter @message like /error|failed|timeout/
| sort @timestamp desc

-- Check postgres logs
fields @timestamp, @message
| filter @message like /connection|authentication|role/
| sort @timestamp desc
```

### Scenario 4: After Deployment Issues

```sql
-- Check deployment log for what changed
fields @timestamp, @message
| filter @message like /Deployment Started/
| sort @timestamp desc
| limit 1

-- Check for errors after deployment time
fields @timestamp, @message
| filter @timestamp > <deployment_timestamp>
| filter @message like /error|Error|failed/
| sort @timestamp asc
```

### Scenario 5: High Error Rate

```sql
-- Identify which service has most errors
fields @logStream, @message
| filter @message like /error|Error|ERROR/
| stats count() as error_count by @logStream
| sort error_count desc

-- Then drill into that specific log group
```

---

## Setting Up CloudWatch Alarms

You can create alarms based on these queries:

### High Error Rate Alarm

```sql
fields @timestamp
| filter @message like /error|Error|ERROR/
| stats count() as error_count by bin(5m)
| filter error_count > 10
```

**Alarm**: Trigger when error_count > 10 in any 5-minute window

### Backend Down Alarm

```sql
fields @timestamp
| filter @message like /server listening|started/
| stats count() as health_check by bin(5m)
```

**Alarm**: Trigger when health_check = 0 for 2 consecutive periods

### Slow Response Time Alarm

```sql
fields @timestamp, @message
| parse @message '* * *' as ip, status, response_time
| filter response_time > 3.0
| stats count() as slow_requests by bin(5m)
```

**Alarm**: Trigger when slow_requests > 5 in any 5-minute window

---

## Log Retention Policy

| Log Group        | Retention | Reason                              |
| ---------------- | --------- | ----------------------------------- |
| Application logs | 7 days    | Active debugging period             |
| Deployment logs  | 14 days   | Audit trail and rollback reference  |
| System logs      | 3 days    | High volume, less frequently needed |
| Nginx access     | 7 days    | Traffic analysis                    |
| Nginx error      | 7 days    | Error pattern analysis              |
| PostgreSQL       | 7 days    | Query optimization and debugging    |

**Note**: Retention can be adjusted in `config/cloudwatch/cloudwatch-config.json`

---

## Cost Optimization Tips

1. **Use Log Filtering**: Only log ERROR and WARN in production, not DEBUG
2. **Archive Old Logs**: Export to S3 for long-term storage (cheaper)
3. **Limit Queries**: Use time ranges to reduce data scanned
4. **Sample High-Volume Logs**: Consider sampling nginx access logs at high traffic

---

## Viewing Logs

### Via AWS Console

1. Go to **CloudWatch** → **Log groups**
2. Select a log group
3. Click on a log stream
4. Use **CloudWatch Insights** for complex queries

### Via AWS CLI

```bash
# List log groups
aws logs describe-log-groups --log-group-name-prefix '/smartcontactai'

# Tail logs in real-time
aws logs tail /smartcontactai/application/backend --follow

# View recent logs
aws logs tail /smartcontactai/deployment --since 1h

# Get log events
aws logs get-log-events \
  --log-group-name /smartcontactai/application/backend \
  --log-stream-name i-051c22b673f59018e/stdout \
  --limit 50
```

### Via EC2 Instance

```bash
# View local logs (before CloudWatch sync)
tail -f ~/apps/smartcontactai/logs/backend-out.log
tail -f ~/apps/smartcontactai/logs/backend-error.log
tail -f ~/logs/deployment-*.log

# Check CloudWatch Agent status
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a status

# View agent logs
sudo tail -f /opt/aws/amazon-cloudwatch-agent/logs/amazon-cloudwatch-agent.log
```

---

## Next Steps

- [CloudWatch Setup Guide](./CLOUDWATCH_SETUP.md) - Initial configuration
- [CloudWatch Quick Start](./CLOUDWATCH_QUICK_START.md) - Getting started
- [Deployment Guide](./DEPLOYMENT.md) - Deployment process

---

**Last Updated**: 2025-11-04
**Version**: 1.0
