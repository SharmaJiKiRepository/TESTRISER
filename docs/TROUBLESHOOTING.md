# Troubleshooting Guide

Solutions to common issues and problems.

---

## Quick Diagnostics

Run this command to get a complete system overview:

```bash
echo "=== PM2 ===" && pm2 status && \
echo "=== Nginx ===" && sudo systemctl status nginx && \
echo "=== Disk ===" && df -h && \
echo "=== Memory ===" && free -h && \
echo "=== Backend Logs ===" && tail -20 ~/logs/backend-error.log && \
echo "=== Nginx Logs ===" && sudo tail -20 /var/log/nginx/error.log
```

---

## Common Issues

### 1. npm: command not found

**Problem:** Node.js/npm not found in PATH

**Solution:**

```bash
# Load NVM
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Verify
node --version
npm --version

# Add to ~/.bashrc for permanent fix
echo 'export NVM_DIR="$HOME/.nvm"' >> ~/.bashrc
echo '[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"' >> ~/.bashrc
```

---

### 2. Out of Memory During Deployment

**Problem:** npm install or build fails with "JavaScript heap out of memory"

**Solution:**

```bash
# Check current memory
free -h

# Check if swap exists
swapon --show

# Add swap if missing (2GB)
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# Verify
free -h
```

---

### 3. Port 80 Connection Refused

**Problem:** Cannot access application via port 80

**Solution:**

```bash
# Check if nginx is running
sudo systemctl status nginx

# Check if port 80 is listening
sudo netstat -tlnp | grep :80

# If nginx is stopped
sudo systemctl start nginx

# If nginx is running but port not listening
sudo nginx -t  # Check config
sudo systemctl restart nginx

# Check security group (AWS Console)
# Ensure port 80 is open to 0.0.0.0/0
```

---

### 4. Services Not Starting

**Problem:** PM2 services show "errored" or "stopped"

**Solution:**

```bash
# Check PM2 status
pm2 status

# View detailed logs
pm2 logs smartcontactai-backend --lines 50
pm2 logs smartcontactai-frontend --lines 50

# Common fixes:

# 1. Environment variables missing
cd ~/apps/smartcontactai/backend
cat .env  # Check all vars are set

# 2. Port already in use
sudo lsof -i :5000
sudo lsof -i :3000
# Kill if needed: sudo kill -9 PID

# 3. Dependencies not installed
cd ~/apps/smartcontactai/backend && npm install
cd ~/apps/smartcontactai/frontend && npm install

# 4. Restart services
pm2 delete all
pm2 start ~/apps/smartcontactai/ecosystem.config.js
```

---

### 5. Database Connection Failed

**Problem:** Backend can't connect to PostgreSQL

**Solution:**

```bash
# Check DATABASE_URL
cd ~/apps/smartcontactai/backend
cat .env | grep DATABASE_URL

# Test connection
npm run db:push

# Common issues:

# 1. Wrong connection string
# Format: postgresql://USER:PASSWORD@HOST:5432/DATABASE
# Check password has no special chars or escape them

# 2. Database doesn't exist
# Create in Supabase dashboard or:
# psql $DATABASE_URL -c "CREATE DATABASE smartcontact_ai;"

# 3. Network issue
# Ping database host
# Check security group allows connections from EC2

# View backend logs for specific error
pm2 logs smartcontactai-backend | grep -i database
```

---

### 6. API 404 Errors (Double /api)

**Problem:** API calls get 404, URL shows `/api/api/...`

**Solution:**

```bash
# Frontend .env should NOT include /api suffix
# Wrong:
NEXT_PUBLIC_API_URL="http://EC2_IP/api"

# Correct:
NEXT_PUBLIC_API_URL="http://EC2_IP"

# Frontend code automatically adds /api

# Fix:
cd ~/apps/smartcontactai/frontend
nano .env.production
# Remove /api from URL
npm run build
pm2 restart leadgen-frontend
```

---

### 7. Nginx 502 Bad Gateway

**Problem:** Nginx returns 502 error

**Solution:**

```bash
# Check if backend services are running
pm2 status
curl http://localhost:5000/health
curl http://localhost:3000

# If services down, restart
pm2 restart all

# Check nginx error log
sudo tail -f /var/log/nginx/smartcontact-error.log

# Check nginx config
sudo nginx -t

# Restart nginx
sudo systemctl restart nginx
```

---

### 8. Frontend Shows 500 Error

**Problem:** Frontend loads but shows internal server error

**Solution:**

```bash
# Check frontend logs
pm2 logs smartcontactai-frontend --lines 100

# Common causes:

# 1. API_URL not set
cd ~/apps/smartcontactai/frontend
cat .env.production | grep NEXT_PUBLIC_API_URL

# 2. Build failed
npm run build
pm2 restart leadgen-frontend

# 3. Backend down
curl http://localhost:5000/health
```

---

### 9. JWT Token Errors

**Problem:** "Invalid token" or authentication errors

**Solution:**

```bash
# Check JWT_SECRET is set
cd ~/apps/smartcontactai/backend
cat .env | grep JWT_SECRET

# If missing, generate new one
openssl rand -hex 64

# Add to .env
echo 'JWT_SECRET="generated_secret_here"' >> .env

# Restart backend
pm2 restart smartcontactai-backend

# Clear browser cookies/localStorage
# Users need to login again
```

---

### 10. Build Fails in GitHub Actions

**Problem:** GitHub Actions deployment fails

**Solutions:**

```bash
# 1. Check GitHub Secrets are set
# Go to: Settings → Secrets → Actions
# Required: AWS_EC2_IP, AWS_EC2_USERNAME, AWS_EC2_PEM_KEY,
#           DATABASE_URL, JWT_SECRET

# 2. Check Actions logs
# Go to: Actions tab → Click failed workflow → View logs

# 3. SSH to server and check manually
ssh -i key.pem ubuntu@EC2_IP
cd ~/apps/smartcontactai
git pull origin main
./deploy.sh
```

---

## Emergency Procedures

### Complete System Restart

```bash
# 1. Stop all services
pm2 stop all
sudo systemctl stop nginx

# 2. Clear PM2 logs
pm2 flush

# 3. Start nginx
sudo systemctl start nginx
sudo systemctl status nginx

# 4. Start PM2 services
pm2 start ~/apps/smartcontactai/ecosystem.config.js

# 5. Verify
pm2 status
curl http://localhost/health
```

---

### Rollback Deployment

```bash
# SSH to server
ssh -i key.pem ubuntu@EC2_IP

# Navigate to app
cd ~/apps/smartcontactai

# View recent commits
git log --oneline -10

# Rollback to previous commit
git checkout PREVIOUS_COMMIT_HASH

# Redeploy
./deploy.sh

# Or return to main
git checkout main
git pull origin main
```

---

### Clear Everything and Redeploy

**CAUTION: This will restart from scratch**

```bash
# SSH to server
ssh -i key.pem ubuntu@EC2_IP

# Stop services
pm2 stop all
pm2 delete all

# Backup current app
mv ~/apps/smartcontactai ~/apps/smartcontactai.backup.$(date +%s)

# Clone fresh
cd ~/apps
git clone YOUR_REPO_URL smartcontactai
cd smartcontactai

# Setup environment
cd backend
cp .env.example .env
nano .env  # Add DATABASE_URL, JWT_SECRET, etc.

cd ../frontend
cp .env.production.example .env.production
nano .env.production  # Add NEXT_PUBLIC_API_URL

# Deploy
cd ~/apps/smartcontactai
./deploy.sh
```

---

## Debugging Tips

### Enable Debug Mode

Backend:

```bash
# Add to backend/.env
DEBUG=true
LOG_LEVEL=debug

pm2 restart leadgen-backend
pm2 logs leadgen-backend
```

Frontend:

```bash
# Add to frontend/.env.production
NEXT_PUBLIC_DEBUG=true

npm run build
pm2 restart leadgen-frontend
```

### Check Request Flow

```bash
# 1. Check nginx receives request
sudo tail -f /var/log/nginx/smartcontact-access.log

# 2. Check backend receives request
pm2 logs leadgen-backend

# 3. Test direct backend
curl http://localhost:5000/health

# 4. Test via nginx
curl http://localhost/health
```

### Network Debugging

```bash
# Check all listening ports
sudo netstat -tlnp

# Check specific service
sudo lsof -i :80   # nginx
sudo lsof -i :3000 # frontend
sudo lsof -i :5000 # backend

# Test connectivity
curl -v http://localhost:5000/health
curl -v http://localhost/health
```

---

## Getting Help

If none of these solutions work:

1. **Collect diagnostic info:**

   ```bash
   pm2 status > debug.txt
   pm2 logs --lines 100 >> debug.txt
   sudo nginx -t >> debug.txt
   free -h >> debug.txt
   df -h >> debug.txt
   ```

2. **Check logs carefully:**
   - PM2 logs: `pm2 logs --lines 200`
   - Nginx logs: `sudo tail -100 /var/log/nginx/error.log`
   - System logs: `sudo tail -100 /var/log/syslog`

3. **Review recent changes:**
   - What changed before the issue started?
   - Check git history: `git log --oneline -10`
   - Compare with working version

4. **Search for specific error:**
   - Copy exact error message
   - Search in project issues, Stack Overflow, or documentation
