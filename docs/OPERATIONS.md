# Operations Guide

Day-to-day operations, monitoring, and maintenance for SmartContact AI.

---

## PM2 Process Management

### Status Commands

```bash
# View all processes
pm2 status

# Detailed info
pm2 show smartcontactai-backend
pm2 show smartcontactai-frontend
```

### Logs

```bash
# View all logs
pm2 logs

# Specific service
pm2 logs smartcontactai-backend
pm2 logs smartcontactai-frontend

# Last N lines
pm2 logs --lines 50

# Follow logs
pm2 logs --follow
```

### Restart Services

```bash
# Restart all
pm2 restart all

# Restart specific
pm2 restart smartcontactai-backend
pm2 restart smartcontactai-frontend

# Reload (zero-downtime)
pm2 reload all
```

### Stop/Start Services

```bash
# Stop
pm2 stop smartcontactai-backend
pm2 stop all

# Start
pm2 start ecosystem.config.js
pm2 start smartcontactai-backend

# Delete process
pm2 delete smartcontactai-backend
```

### Monitoring

```bash
# Real-time monitor
pm2 monit

# Save current process list
pm2 save

# Auto-start on reboot
pm2 startup
sudo env PATH=$PATH:/home/ubuntu/.nvm/versions/node/v20.9.0/bin pm2 startup systemd -u ubuntu --hp /home/ubuntu
```

---

## Nginx Management

### Status

```bash
# Check status
sudo systemctl status nginx

# Check if running
sudo systemctl is-active nginx
```

### Configuration

```bash
# Test config syntax
sudo nginx -t

# View config
sudo cat /etc/nginx/sites-available/smartcontact

# Edit config
sudo nano /etc/nginx/sites-available/smartcontact
```

### Reload/Restart

```bash
# Reload (no downtime)
sudo systemctl reload nginx

# Restart (brief downtime)
sudo systemctl restart nginx

# Stop/Start
sudo systemctl stop nginx
sudo systemctl start nginx
```

### Logs

```bash
# Error logs
sudo tail -f /var/log/nginx/smartcontact-error.log

# Access logs
sudo tail -f /var/log/nginx/smartcontact-access.log

# Last 100 lines
sudo tail -100 /var/log/nginx/smartcontact-error.log
```

---

## Health Checks

### Quick Health Check

```bash
# Backend (direct)
curl http://localhost:5000/health

# Frontend (direct)
curl http://localhost:3000

# Via Nginx (external)
curl http://localhost/health
curl http://YOUR_EC2_IP/health
```

### Detailed Health Check

```bash
# Check all components
echo "=== PM2 Status ===" && pm2 status
echo "=== Nginx Status ===" && sudo systemctl status nginx
echo "=== Backend Health ===" && curl -s http://localhost:5000/health
echo "=== Frontend Health ===" && curl -s -o /dev/null -w "%{http_code}" http://localhost:3000
```

---

## Log Management

### Application Logs

```bash
# Backend logs
tail -f ~/logs/backend-out.log
tail -f ~/logs/backend-error.log

# Frontend logs
tail -f ~/logs/frontend-out.log
tail -f ~/logs/frontend-error.log

# PM2 logs (alternative)
pm2 logs smartcontactai-backend --lines 100
pm2 logs smartcontactai-frontend --lines 100
```

### System Logs

```bash
# Nginx error log
sudo tail -f /var/log/nginx/error.log

# Nginx access log
sudo tail -f /var/log/nginx/access.log

# System log
sudo tail -f /var/log/syslog
```

### Clear Logs

```bash
# Clear PM2 logs
pm2 flush

# Rotate nginx logs
sudo logrotate -f /etc/logrotate.d/nginx
```

---

## Resource Monitoring

### Memory

```bash
# Current memory usage
free -h

# Detailed memory info
cat /proc/meminfo

# Check swap
swapon --show
```

### Disk

```bash
# Disk usage
df -h

# Directory sizes
du -sh ~/apps/smartcontactai/*
du -sh ~/logs/*

# Find large files
find ~/apps -type f -size +100M
```

### CPU & Processes

```bash
# Top processes
top

# Better process viewer
htop

# PM2 monitoring
pm2 monit
```

### Network

```bash
# Check ports
sudo netstat -tlnp

# Check specific port
sudo lsof -i :80
sudo lsof -i :3000
sudo lsof -i :5000
```

---

## Backups

### Application Backup

```bash
# Create backup
tar -czf backup-app-$(date +%Y%m%d).tar.gz ~/apps/smartcontactai

# Exclude node_modules
tar -czf backup-app-$(date +%Y%m%d).tar.gz \
  --exclude='node_modules' \
  --exclude='.next' \
  --exclude='dist' \
  ~/apps/smartcontactai
```

### Logs Backup

```bash
# Backup logs
tar -czf backup-logs-$(date +%Y%m%d).tar.gz ~/logs

# Backup specific date
tar -czf backup-logs-$(date +%Y%m%d).tar.gz ~/logs/*$(date +%Y-%m-%d)*
```

### Download Backups

From your local machine:

```bash
# Download backup
scp -i key.pem ubuntu@EC2_IP:~/backup-*.tar.gz ./

# Download specific backup
scp -i key.pem ubuntu@EC2_IP:~/backup-app-20250104.tar.gz ./
```

### Restore from Backup

```bash
# Stop services
pm2 stop all

# Extract backup
tar -xzf backup-app-20250104.tar.gz -C ~/

# Restart services
pm2 start ecosystem.config.js
```

---

## Maintenance Tasks

### System Updates

```bash
# Update package lists
sudo apt-get update

# Upgrade packages
sudo apt-get upgrade -y

# Clean up
sudo apt-get autoremove -y
sudo apt-get autoclean
```

### Node.js Updates

```bash
# Check current version
node --version

# List available versions
nvm ls-remote

# Install new version
nvm install 20.9.0

# Use new version
nvm use 20.9.0

# Set default
nvm alias default 20.9.0

# Reinstall global packages
nvm reinstall-packages 18.17.0
```

### Clean Old Logs

```bash
# Remove old PM2 logs
pm2 flush

# Remove old nginx logs (older than 7 days)
sudo find /var/log/nginx -name "*.gz" -mtime +7 -delete

# Clean old application logs
find ~/logs -name "*.log" -mtime +30 -delete
```

### Database Maintenance

```bash
# Navigate to backend
cd ~/apps/smartcontactai/backend

# Run migrations
npm run db:push

# Check database size
echo "SELECT pg_size_pretty(pg_database_size('your_db_name'));" | psql $DATABASE_URL
```

---

## Security

### Firewall Status

```bash
# Check UFW status
sudo ufw status

# Enable UFW
sudo ufw enable

# Allow specific ports
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
```

### SSH Security

```bash
# Disable password authentication (use keys only)
sudo nano /etc/ssh/sshd_config
# Set: PasswordAuthentication no
sudo systemctl restart sshd

# List active SSH sessions
who
w
```

### Update Secrets

```bash
# Update JWT secret
cd ~/apps/smartcontactai/backend
nano .env
# Change JWT_SECRET
pm2 restart smartcontactai-backend

# Update database password
# 1. Change in database provider (Supabase)
# 2. Update DATABASE_URL in .env
# 3. Restart backend
```

---

## Performance Optimization

### PM2 Cluster Mode

For better performance, use cluster mode:

```bash
# Edit ecosystem.config.js
instances: 2,  # or 'max' for all CPUs
exec_mode: 'cluster'

# Restart
pm2 restart all
```

### Nginx Caching

Add to nginx config:

```nginx
# Cache static files
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### Database Connection Pooling

Already configured in Prisma. Check `backend/prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  pool_timeout = 20
  connection_limit = 10
}
```

---

## Scheduled Tasks

### Setup Cron Jobs

```bash
# Edit crontab
crontab -e

# Daily backup at 2 AM
0 2 * * * cd ~ && tar -czf backup-app-$(date +\%Y\%m\%d).tar.gz apps/smartcontactai

# Weekly log cleanup
0 3 * * 0 pm2 flush

# Monthly system update
0 4 1 * * sudo apt-get update && sudo apt-get upgrade -y
```

---

## Quick Reference

### One-Line Commands

```bash
# Complete health check
curl http://localhost/health && pm2 status && sudo systemctl status nginx

# Restart everything
pm2 restart all && sudo systemctl restart nginx

# Check versions
echo "Node: $(node -v) | npm: $(npm -v) | PM2: $(pm2 -v) | Nginx: $(nginx -v 2>&1)"

# View all logs
pm2 logs --lines 20 && sudo tail -20 /var/log/nginx/error.log

# Disk and memory
df -h && free -h
```

---

## Emergency Procedures

See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for emergency procedures.
