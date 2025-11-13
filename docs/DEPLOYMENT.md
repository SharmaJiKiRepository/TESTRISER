# Deployment Guide

Production deployment guide for AWS EC2 with automated CI/CD.

---

## Prerequisites

### 1. AWS EC2 Instance

- **Instance Type:** t2.small or better
- **OS:** Ubuntu 24.04 LTS
- **Storage:** 20GB+
- **RAM:** 2GB+ (or 1GB with swap)

**Security Group:**

```
Inbound Rules:
- Port 22 (SSH) - Your IP
- Port 80 (HTTP) - 0.0.0.0/0
- Port 443 (HTTPS) - 0.0.0.0/0
```

### 2. Database (Supabase)

1. Create project at [supabase.com](https://supabase.com)
2. Get connection string from Settings → Database
3. Format: `postgresql://user:pass@host:5432/db`

### 3. GitHub Secrets

Configure in **Settings → Secrets → Actions:**

```
AWS_EC2_IP              # EC2 public IP address
AWS_EC2_USERNAME        # ubuntu
AWS_EC2_PEM_KEY         # Private SSH key content
DATABASE_URL            # PostgreSQL connection string
JWT_SECRET              # openssl rand -hex 64
CLAUDE_CODE_OAUTH_TOKEN # Optional: Claude API key
```

---

## First-Time Deployment

### Step 1: Server Setup

SSH to your EC2 instance:

```bash
ssh -i key.pem ubuntu@YOUR_EC2_IP
```

Download and run the setup script:

```bash
curl -o setup-server.sh https://raw.githubusercontent.com/USER/REPO/main/scripts/setup-server.sh
chmod +x setup-server.sh
./setup-server.sh
```

Verify installation:

```bash
node --version  # v20.9.0
pm2 --version
nginx -v
```

**Duration:** ~5-10 minutes

### Step 2: Configure GitHub Secrets

Add all required secrets (see Prerequisites section above).

### Step 3: Deploy Application

From your local machine:

```bash
git push origin main
```

This triggers GitHub Actions which will:

1. Detect changes
2. Build the application
3. Copy files to EC2
4. Run deployment script
5. Start services

**First deployment:** ~5-10 minutes

---

## Automated Deployments

### How It Works

Every push to `main` branch triggers automatic deployment:

```
Push to main
    ↓
GitHub Actions (Detect Changes)
    ↓
Build Changed Components
    ├─ Backend: npm ci && npm run build
    ├─ Frontend: npm ci && npm run build
    └─ Skip if no changes
    ↓
Copy to EC2 (rsync)
    ↓
SSH to EC2 → Run deploy.sh
    ├─ Install dependencies (if needed)
    ├─ Run migrations (if backend changed)
    ├─ Restart services (if needed)
    └─ Update nginx (if config changed)
    ↓
Health Checks
    ↓
Success!
```

### Selective Deployment

The CI/CD pipeline automatically detects changes:

- **Backend changes:** Rebuilds backend, runs migrations, restarts backend service
- **Frontend changes:** Rebuilds frontend, restarts frontend service
- **Nginx changes:** Updates config, reloads nginx
- **No changes:** Skips unnecessary steps

**Typical deployment:** ~2-3 minutes

---

## Manual Deployment

If you need to deploy manually:

```bash
# SSH to server
ssh -i key.pem ubuntu@EC2_IP

# Navigate to app directory
cd ~/apps/smartcontactai

# Pull latest changes
git pull origin main

# Run deployment script
./deploy.sh
```

Or run specific deployment functions:

```bash
source deploy.sh

# Individual functions
install_backend_deps
install_frontend_deps
run_migrations
start_services
setup_nginx
```

---

## Deployment Verification

### 1. Check Services

```bash
pm2 status
```

Should show:

- `smartcontactai-backend` - online
- `smartcontactai-frontend` - online

### 2. Check Nginx

```bash
sudo systemctl status nginx
```

Should show: `active (running)`

### 3. Test Endpoints

```bash
# Health check
curl http://YOUR_EC2_IP/health

# Frontend
curl http://YOUR_EC2_IP/

# API docs
curl http://YOUR_EC2_IP/api-docs
```

### 4. Check Logs

```bash
# Application logs
pm2 logs

# Nginx logs
sudo tail -f /var/log/nginx/smartcontact-error.log
```

---

## Rollback

If deployment fails, rollback to previous version:

```bash
# SSH to server
ssh -i key.pem ubuntu@EC2_IP

# Navigate to app
cd ~/apps/smartcontactai

# Checkout previous commit
git log --oneline -5
git checkout PREVIOUS_COMMIT_HASH

# Redeploy
./deploy.sh
```

---

## SSL/TLS Setup (Optional)

### 1. Point Domain to EC2

Add A record: `yourdomain.com → EC2_IP`

### 2. Install Certbot

```bash
sudo apt install certbot python3-certbot-nginx
```

### 3. Get Certificate

```bash
sudo certbot --nginx -d yourdomain.com
```

### 4. Update Nginx Config

The nginx config includes commented HTTPS section. After getting certificate:

```bash
sudo nano /etc/nginx/sites-available/smartcontact
# Uncomment HTTPS section
sudo nginx -t
sudo systemctl reload nginx
```

---

## Deployment Checklist

Before deploying to production:

- [ ] All tests passing locally
- [ ] Environment variables configured in GitHub Secrets
- [ ] Database accessible from EC2
- [ ] EC2 security group configured
- [ ] Domain DNS configured (if using custom domain)
- [ ] SSL certificate obtained (if using HTTPS)
- [ ] Backup created (if updating existing deployment)

---

## Scripts Reference

### setup-server.sh

- **Purpose:** First-time server setup
- **Installs:** NVM, Node.js, PM2, Nginx, Swap, Firewall
- **Run:** Once per server
- **Safe:** Idempotent (can run multiple times)
- **Duration:** 5-10 minutes

### deploy.sh

- **Purpose:** Application deployment
- **Called by:** GitHub Actions (automatic) or manual SSH
- **Features:** Selective deployment, health checks
- **Duration:** 2-5 minutes

---

## Support

If deployment fails:

1. Check GitHub Actions logs
2. SSH to server and check `pm2 logs`
3. Review nginx logs: `sudo tail -f /var/log/nginx/error.log`
4. See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
