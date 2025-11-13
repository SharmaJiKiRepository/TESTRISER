# Scripts Directory

This directory contains deployment and setup scripts for SmartContact AI.

## Scripts Overview

### 🚀 Production Scripts (Active)

#### `deploy.sh`

**Purpose:** Main deployment script executed on the EC2 server

**Used By:** GitHub Actions workflow (`.github/workflows/deploy.yml`)

**Functions:**

- `setup_swap()` - Configure 2GB swap memory for memory-constrained instances
- `install_backend_deps()` - Install backend npm dependencies
- `install_frontend_deps()` - Install frontend npm dependencies
- `run_migrations()` - Execute Prisma database migrations
- `start_services()` - Start/restart PM2 services
- `setup_nginx()` - Install and configure Nginx reverse proxy

**When It Runs:**

- Automatically during GitHub Actions deployment
- Can be run manually on server: `./deploy.sh`
- Selective execution based on what changed

**Example:**

```bash
# SSH to server
ssh -i key.pem ubuntu@EC2_IP

# Navigate to app directory
cd ~/apps/smartcontactai

# Run deployment script
source deploy.sh

# Run specific functions
setup_swap
install_backend_deps
start_services
```

---

#### `setup-server.sh`

**Purpose:** First-time server setup - installs all required dependencies

**Used For:** Preparing a fresh EC2 instance for deployment

**What It Installs:**

1. **System Updates** - Latest Ubuntu packages
2. **Essential Tools** - build-essential, curl, wget, git
3. **Node.js** - via NVM (Node Version Manager)
   - NVM v0.39.0
   - Node.js v20.9.0
   - npm latest
4. **PM2** - Process manager for Node.js
5. **Nginx** - Web server and reverse proxy
6. **Swap Memory** - 2GB swap file for low-memory instances
7. **Firewall** - UFW configured for ports 22, 80, 443
8. **Security** - Fail2ban for SSH protection

**When to Run:**

- **First time only** when setting up a new EC2 instance
- Before the first deployment from GitHub Actions

**Usage:**

```bash
# Option 1: Download and run
curl -o setup-server.sh https://raw.githubusercontent.com/YOUR_USERNAME/smartcontact-ai/main/scripts/setup-server.sh
chmod +x setup-server.sh
./setup-server.sh

# Option 2: If you've already cloned the repo
cd ~/smartcontact-ai/scripts
chmod +x setup-server.sh
./setup-server.sh
```

**Output:**

- Colored terminal output (green ✓, yellow ⚠, red ✗)
- Progress updates for each installation step
- Final summary showing installed versions
- Next steps instructions

**Duration:** ~5-10 minutes

---

## Workflow Diagram

```
Fresh EC2 Instance
        │
        ▼
   setup-server.sh (run once)
        │
        ├─ Install NVM + Node.js
        ├─ Install PM2
        ├─ Install Nginx
        ├─ Configure Swap
        ├─ Setup Firewall
        └─ Install Security Tools
        │
        ▼
  Server Ready for Deployment
        │
        ▼
   GitHub Actions (push to main)
        │
        ├─ Build backend/frontend
        ├─ Copy files to EC2 via rsync
        ├─ SSH to EC2
        └─ Run deploy.sh
              │
              ├─ install_backend_deps (if backend changed)
              ├─ install_frontend_deps (if frontend changed)
              ├─ run_migrations (if backend changed)
              ├─ start_services (if needed)
              └─ setup_nginx (if config changed)
              │
              ▼
        Deployment Complete!
```

---

## Script Comparison

| Feature                  | setup-server.sh                          | deploy.sh                           |
| ------------------------ | ---------------------------------------- | ----------------------------------- |
| **Purpose**              | First-time server setup                  | Application deployment              |
| **Frequency**            | Once per server                          | Every deployment                    |
| **Installs**             | NVM, Node.js, PM2, Nginx, Swap, Firewall | Nothing (uses existing)             |
| **Dependencies**         | None (runs on fresh Ubuntu)              | Requires setup-server.sh ran first  |
| **Deployment**           | N/A                                      | Copies files, installs npm packages |
| **User Interaction**     | Can run manually                         | Called by GitHub Actions            |
| **Typical Runtime**      | 5-10 minutes                             | 2-5 minutes                         |
| **Requires Root (sudo)** | Yes (for system packages)                | Yes (for Nginx config)              |

---

## Best Practices

### First Deployment Checklist

1. ✅ Launch EC2 instance (Ubuntu 24.04 LTS)
2. ✅ Configure security group (ports 22, 80, 443)
3. ✅ SSH to instance
4. ✅ Run `setup-server.sh`
5. ✅ Verify installation (node, pm2, nginx)
6. ✅ Configure GitHub Secrets
7. ✅ Push to main branch → triggers deployment
8. ✅ Monitor GitHub Actions logs
9. ✅ Verify deployment (`curl http://EC2_IP/health`)

### Subsequent Deployments

1. Make code changes locally
2. Commit and push to main
3. GitHub Actions automatically:
   - Detects what changed
   - Builds only changed components
   - Deploys via `deploy.sh`
   - Verifies health checks

### Manual Deployment (Emergency)

If GitHub Actions fails or you need manual control:

```bash
# SSH to server
ssh -i key.pem ubuntu@EC2_IP

# Navigate to app directory
cd ~/apps/smartcontactai

# Pull latest code (if git repo on server)
git pull origin main

# Or copy files manually from local
# rsync -avz -e "ssh -i key.pem" ./backend/ ubuntu@EC2_IP:~/apps/smartcontactai/backend/

# Run deployment
./deploy.sh

# Or run specific steps
source deploy.sh
install_backend_deps
run_migrations
start_services
```

---

## Troubleshooting

### setup-server.sh Issues

**Issue: Permission denied**

```bash
chmod +x setup-server.sh
```

**Issue: NVM not found after installation**

```bash
# Load NVM manually
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Add to ~/.bashrc for persistence
echo 'export NVM_DIR="$HOME/.nvm"' >> ~/.bashrc
echo '[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"' >> ~/.bashrc
```

**Issue: Nginx installation fails**

```bash
# Update package list
sudo apt-get update

# Retry installation
sudo apt-get install -y nginx
```

### deploy.sh Issues

**Issue: npm: command not found**

```bash
# NVM not loaded - source it
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
```

**Issue: Out of memory**

```bash
# Check if swap exists
free -h

# If not, run setup-server.sh again or manually create swap
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

**Issue: PM2 not found**

```bash
# Install PM2 globally
npm install -g pm2
```

---

## Security Notes

### Secrets Management

**Never commit:**

- `.env` files
- SSH keys (`.pem` files)
- Database passwords
- JWT secrets
- API keys

**Always use:**

- GitHub Secrets for sensitive data
- Environment variables in production
- `.gitignore` for local secrets

### File Permissions

```bash
# Script files
chmod +x *.sh

# SSH keys
chmod 600 ~/.ssh/your-key.pem

# Environment files
chmod 600 ~/apps/smartcontactai/backend/.env
```

---

## Related Documentation

- **Deployment Guide:** `docs/DEPLOYMENT.md` - Complete deployment walkthrough
- **Architecture:** `docs/ARCHITECTURE.md` - System architecture and components
- **Quick Reference:** `docs/QUICK-REFERENCE.md` - Command cheat sheet
- **Main README:** `../README.md` - Project overview

---

**Last Updated:** 2025-11-04
