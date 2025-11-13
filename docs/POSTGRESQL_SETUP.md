# PostgreSQL Production Setup Guide

This guide covers setting up self-hosted PostgreSQL on EC2, database backups, performance monitoring, and using Drizzle Studio for database management.

## Table of Contents

- [Overview](#overview)
- [Quick Start](#quick-start)
- [PostgreSQL Installation on EC2](#postgresql-installation-on-ec2)
- [Database Viewer (Drizzle Studio)](#database-viewer-drizzle-studio)
- [Backup Strategy](#backup-strategy)
- [Performance Monitoring](#performance-monitoring)
- [Migration from Supabase](#migration-from-supabase)
- [Troubleshooting](#troubleshooting)

## Overview

### Current Setup

- **ORM**: Drizzle ORM (TypeScript-first SQL ORM)
- **Database**: PostgreSQL 15
- **Connection Pooling**: postgres.js (max 10 connections)
- **Migration Strategy**: Schema-push approach (no versioned migrations)
- **GUI Tool**: Drizzle Studio (built-in)

### Architecture

```
┌─────────────┐
│   Backend   │
│  (Node.js)  │
└──────┬──────┘
       │
       │ postgres.js
       │ (connection pool)
       │
┌──────▼──────────────┐
│   PostgreSQL 15     │
│   (Self-hosted)     │
│   - EC2 Instance    │
│   - Local Storage   │
│   - Automated Backup│
└─────────────────────┘
```

## Quick Start

### For Development (Using Supabase)

```bash
# Already configured - no action needed
cd backend
npm install
npm run db:push
npm run seed
npm run dev
```

### For Production (Self-hosted PostgreSQL on EC2)

```bash
# 1. SSH to EC2 instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# 2. Run PostgreSQL installation script
cd ~/apps/smartcontactai
sudo ./scripts/setup-postgres.sh

# 3. Save credentials and update GitHub Secrets
# Add DATABASE_URL to GitHub Secrets

# 4. Deploy application
git push origin main  # Triggers automated deployment
```

## PostgreSQL Installation on EC2

### Prerequisites

- Ubuntu 20.04+ EC2 instance
- Root/sudo access
- At least 1GB free RAM
- 10GB free disk space

### Installation Steps

#### 1. Run Installation Script

```bash
cd ~/apps/smartcontactai
sudo chmod +x scripts/setup-postgres.sh
sudo ./scripts/setup-postgres.sh
```

The script will:

- Install PostgreSQL 15 from official repository
- Configure for production (memory, connections, logging)
- Create database and user with secure password
- Enable required extensions (uuid-ossp, pg_stat_statements)
- Set up backup directory
- Configure slow query logging (>1s queries)

#### 2. Save Database Credentials

After installation completes, save the credentials shown:

```bash
Database Name: smartcontact_ai
Database User: smartcontact_user
Database Password: [generated password]

Connection String:
DATABASE_URL="postgresql://smartcontact_user:password@localhost:5432/smartcontact_ai"
```

**IMPORTANT**: Save these credentials securely and delete `/tmp/db_credentials.txt`

```bash
# Copy credentials
cat /tmp/db_credentials.txt

# Delete credentials file
sudo rm /tmp/db_credentials.txt
```

#### 3. Update GitHub Secrets

Add the `DATABASE_URL` to your GitHub repository secrets:

1. Go to: `Settings → Secrets and variables → Actions`
2. Update `DATABASE_URL` secret with the new connection string

### Configuration Details

The installation script optimizes PostgreSQL based on your EC2 instance size:

**Memory Settings** (auto-calculated):

- `shared_buffers`: 25% of RAM (max 8GB)
- `effective_cache_size`: 50% of RAM
- `work_mem`: Optimized for connection pool
- `maintenance_work_mem`: 5% of RAM (max 2GB)

**Performance Settings**:

- `max_connections`: 100
- `random_page_cost`: 1.1 (optimized for SSD)
- `effective_io_concurrency`: 200

**Logging** (for monitoring):

- Slow queries logged (>1000ms)
- Connection tracking enabled
- Lock waits logged
- pg_stat_statements enabled

## Database Viewer (Drizzle Studio)

### Local Development

Access your local/Supabase database:

```bash
cd backend
npm run db:studio
```

Open: http://localhost:4983

### Production Database Access

#### Option 1: SSH Tunnel (Recommended)

```bash
# 1. Create SSH tunnel to EC2
ssh -L 5432:localhost:5432 -i your-key.pem ubuntu@your-ec2-ip

# 2. In a new terminal, set DATABASE_URL to tunnel
export DATABASE_URL="postgresql://smartcontact_user:password@localhost:5432/smartcontact_ai"

# 3. Run Drizzle Studio
cd backend
npm run db:studio:prod
```

Open: http://localhost:4983

#### Option 2: Temporary Public Access (Not Recommended)

Only use for debugging, then immediately revert:

```bash
# Enable remote access (TEMPORARY)
sudo nano /etc/postgresql/15/main/postgresql.conf
# Change: listen_addresses = '*'

sudo nano /etc/postgresql/15/main/pg_hba.conf
# Add: host all all 0.0.0.0/0 md5

sudo systemctl restart postgresql

# Access from local machine
export DATABASE_URL="postgresql://user:pass@your-ec2-ip:5432/dbname"
npm run db:studio:prod

# REVERT CHANGES IMMEDIATELY AFTER
```

## Backup Strategy

### Available Backup Scripts

```bash
# Create manual backup
npm run db:backup

# Create backup with custom name
npm run db:backup -- --name pre-migration-backup

# List all backups
npm run db:backup:list

# Restore from specific backup
npm run db:restore -- --file backup_2025-11-04_12-30-45.sql

# Restore from latest backup
npm run db:restore:latest
```

### Automated Backups

#### Pre-deployment Backups

Backups are automatically created before each deployment:

```yaml
# In .github/workflows/deploy.yml
- Deployment triggered
- Backup created (if backend changed)
- Migrations run
- Services restarted
```

**Location**: `~/apps/smartcontactai/backups/database/`

**Retention**: Last 7 backups (older ones auto-deleted)

#### Manual Backup on EC2

```bash
# SSH to EC2
ssh -i your-key.pem ubuntu@your-ec2-ip

# Navigate to backend
cd ~/apps/smartcontactai/backend

# Create backup
npm run db:backup

# List backups
npm run db:backup:list
```

### Backup Storage

**Default Location**: `~/apps/smartcontactai/backups/database/`

**Backup Format**: Plain SQL (`.sql` files)

**Rotation Policy**: Keep last 7 backups

### Disaster Recovery

#### Restore from Backup

```bash
# 1. SSH to EC2
ssh -i your-key.pem ubuntu@your-ec2-ip

# 2. Navigate to backend
cd ~/apps/smartcontactai/backend

# 3. List available backups
npm run db:backup:list

# 4. Restore (creates safety backup automatically)
npm run db:restore -- --file backup_2025-11-04_12-30-45.sql

# 5. Verify data
npm run db:studio

# 6. Restart services
pm2 restart all
```

**Note**: Restore script automatically creates a safety backup before restoration.

## Performance Monitoring

### Connection Pool Monitoring

The application tracks connection pool metrics:

```typescript
// backend/src/config/database.ts
import { getConnectionStats } from './config/database';

// Get stats
const stats = getConnectionStats();
// { totalConnections, totalQueries, maxConnections }
```

### Query Performance Logging

#### Development Mode

Enable query logging:

```bash
# In backend/.env
LOG_QUERIES=true
NODE_ENV=development
```

All queries will be logged with execution time.

#### Production Slow Query Logging

PostgreSQL logs slow queries (>1000ms) to:

```bash
/var/log/postgresql/postgresql-*.log
```

View slow queries:

```bash
# SSH to EC2
sudo tail -f /var/log/postgresql/postgresql-*.log | grep "duration:"
```

### Performance Endpoints

#### Health Check with DB Stats

```bash
GET /health/db
```

Response:

```json
{
  "status": "healthy",
  "timestamp": "2025-11-04T12:30:45Z",
  "database": {
    "connected": true,
    "latency": "5ms",
    "stats": {
      "databaseSize": "50 MB",
      "activeConnections": 3,
      "topTables": [...]
    }
  },
  "connectionPool": {
    "totalConnections": 10,
    "idleConnections": 7,
    "activeConnections": 3
  },
  "queries": {
    "totalQueries": 1523,
    "successRate": "99.8%",
    "avgDuration": "12ms"
  }
}
```

#### Detailed Performance Metrics

```bash
GET /api/metrics
```

Provides:

- Query statistics
- Slow queries (>1s)
- Failed queries
- Database size and table stats
- Connection pool metrics

### Using pg_stat_statements

View query performance directly in PostgreSQL:

```sql
-- Connect to database
psql -U smartcontact_user -d smartcontact_ai

-- Most time-consuming queries
SELECT
  substring(query, 1, 50) AS short_query,
  round(total_exec_time::numeric, 2) AS total_time,
  calls,
  round(mean_exec_time::numeric, 2) AS mean_time
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 10;

-- Slowest queries by average time
SELECT
  substring(query, 1, 50) AS short_query,
  round(mean_exec_time::numeric, 2) AS mean_time,
  calls
FROM pg_stat_statements
WHERE calls > 10
ORDER BY mean_exec_time DESC
LIMIT 10;
```

## Migration from Supabase

### Step-by-Step Migration

#### 1. Export Data from Supabase

```bash
# Install PostgreSQL client locally
# Windows: Download from postgresql.org
# Mac: brew install postgresql
# Linux: sudo apt install postgresql-client

# Export from Supabase
pg_dump "postgresql://user:pass@host.supabase.com:5432/postgres" \
  -F p \
  -f supabase_export.sql
```

#### 2. Set Up PostgreSQL on EC2

```bash
# SSH to EC2
ssh -i your-key.pem ubuntu@your-ec2-ip

# Run installation
sudo ./scripts/setup-postgres.sh
```

#### 3. Import Data to EC2 PostgreSQL

```bash
# Upload export file to EC2
scp -i your-key.pem supabase_export.sql ubuntu@your-ec2-ip:~/

# SSH to EC2
ssh -i your-key.pem ubuntu@your-ec2-ip

# Import data
psql -U smartcontact_user -d smartcontact_ai -f ~/supabase_export.sql

# Verify import
psql -U smartcontact_user -d smartcontact_ai -c "\dt"
```

#### 4. Update Environment Variables

```bash
# Update GitHub Secrets
# Go to: Settings → Secrets → DATABASE_URL
# Change from Supabase URL to:
DATABASE_URL="postgresql://smartcontact_user:password@localhost:5432/smartcontact_ai"
```

#### 5. Deploy and Test

```bash
# Trigger deployment
git push origin main

# Monitor deployment
# Check GitHub Actions

# Test application
curl http://your-ec2-ip/health/db
```

### Rollback Plan

If issues occur:

1. Revert `DATABASE_URL` in GitHub Secrets back to Supabase
2. Redeploy application
3. Investigate issues with EC2 PostgreSQL
4. Retry migration when ready

## Troubleshooting

### Connection Issues

**Problem**: Cannot connect to database

```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Check PostgreSQL logs
sudo tail -f /var/log/postgresql/postgresql-*.log

# Test connection
psql -U smartcontact_user -d smartcontact_ai

# Check listen addresses
sudo grep listen_addresses /etc/postgresql/15/main/postgresql.conf
```

### Slow Queries

**Problem**: Application is slow

```bash
# 1. Check slow query log
sudo grep "duration:" /var/log/postgresql/postgresql-*.log

# 2. Check current queries
psql -U smartcontact_user -d smartcontact_ai -c "
  SELECT pid, query, state, wait_event
  FROM pg_stat_activity
  WHERE state != 'idle';
"

# 3. Check for locks
psql -U smartcontact_user -d smartcontact_ai -c "
  SELECT * FROM pg_locks WHERE NOT granted;
"
```

### Out of Memory

**Problem**: PostgreSQL crashes

```bash
# Check memory usage
free -h

# Check PostgreSQL memory settings
psql -U postgres -c "SHOW shared_buffers;"
psql -U postgres -c "SHOW work_mem;"

# Adjust if needed
sudo nano /etc/postgresql/15/main/postgresql.conf
# Reduce: shared_buffers, work_mem
sudo systemctl restart postgresql
```

### Backup/Restore Fails

**Problem**: Backup creation fails

```bash
# Check disk space
df -h

# Check backup directory permissions
ls -la ~/apps/smartcontactai/backups/

# Create directory if missing
mkdir -p ~/apps/smartcontactai/backups/database

# Check pg_dump is available
which pg_dump
pg_dump --version
```

### Connection Pool Exhausted

**Problem**: "Connection pool exhausted" errors

```bash
# Check active connections
psql -U smartcontact_user -d smartcontact_ai -c "
  SELECT count(*) FROM pg_stat_activity;
"

# Increase max_connections (if needed)
sudo nano /etc/postgresql/15/main/postgresql.conf
# max_connections = 200

sudo systemctl restart postgresql
```

## Best Practices

### Security

1. **Never expose PostgreSQL port publicly**
   - Use SSH tunnels for remote access
   - Keep `listen_addresses = 'localhost'`

2. **Use strong passwords**
   - Let setup script generate passwords
   - Store in GitHub Secrets only

3. **Regular backups**
   - Automated pre-deployment backups
   - Weekly manual backups
   - Test restore procedure monthly

### Performance

1. **Monitor slow queries**
   - Check logs weekly
   - Optimize queries >1s
   - Add indexes where needed

2. **Connection pooling**
   - Use application-level pooling (postgres.js)
   - Don't exceed `max_connections`

3. **Regular maintenance**
   - VACUUM runs automatically
   - Monitor table bloat
   - Update statistics

### Database Management

1. **Use Drizzle Studio for**:
   - Viewing data
   - Quick edits
   - Schema exploration

2. **Use psql for**:
   - Complex queries
   - Performance analysis
   - Maintenance tasks

3. **Avoid**:
   - Direct production edits (use migrations)
   - Deleting backups manually
   - Modifying pg_hba.conf for public access

## Commands Reference

### NPM Scripts

```bash
# Database Management
npm run db:push              # Push schema changes
npm run db:studio            # Open Drizzle Studio (dev)
npm run db:studio:prod       # Open Drizzle Studio (prod via SSH)

# Backup & Restore
npm run db:backup            # Create backup
npm run db:backup:list       # List backups
npm run db:restore           # Restore from backup
npm run db:restore:latest    # Restore latest backup

# Seeding
npm run seed                 # Seed dev database
npm run seed:prod            # Seed production database
```

### PostgreSQL Commands

```bash
# Service Management
sudo systemctl status postgresql
sudo systemctl start postgresql
sudo systemctl stop postgresql
sudo systemctl restart postgresql

# Database Access
psql -U smartcontact_user -d smartcontact_ai

# Backup/Restore (manual)
pg_dump -U smartcontact_user smartcontact_ai > backup.sql
psql -U smartcontact_user smartcontact_ai < backup.sql
```

### SSH Tunnel

```bash
# Create tunnel
ssh -L 5432:localhost:5432 -i key.pem ubuntu@ec2-ip

# Use tunnel in another terminal
export DATABASE_URL="postgresql://user:pass@localhost:5432/db"
npm run db:studio:prod
```

## Support

For issues or questions:

1. Check troubleshooting section above
2. Review PostgreSQL logs
3. Check GitHub Actions workflow logs
4. Create issue in repository

## Additional Resources

- [Drizzle ORM Docs](https://orm.drizzle.team/docs/overview)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/15/)
- [postgres.js Docs](https://github.com/porsager/postgres)
- [Drizzle Studio](https://orm.drizzle.team/drizzle-studio/overview)
