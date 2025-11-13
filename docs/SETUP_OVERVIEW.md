# Setup Overview - Simple Guide

**Everything you need to know about setting up SmartContact AI**

---

## 📋 What This Project Has

Your project includes automated setup for:

| Component      | What It Does       | Setup Script          | Auto-Install?        |
| -------------- | ------------------ | --------------------- | -------------------- |
| **Node.js**    | JavaScript runtime | `setup-server.sh`     | ✅ Yes (on deploy)   |
| **PM2**        | Process manager    | `setup-server.sh`     | ✅ Yes (on deploy)   |
| **Nginx**      | Web server         | `setup-server.sh`     | ✅ Yes (on deploy)   |
| **PostgreSQL** | Database           | `setup-postgres.sh`   | ⚠️ Manual (optional) |
| **CloudWatch** | AWS logging        | `setup-cloudwatch.sh` | ⚠️ Manual (optional) |

---

## 🚀 Quick Start (2 Options)

### **Option A: Automatic Setup on Deploy** ⭐ **RECOMMENDED**

Everything installs automatically when you deploy!

```bash
# 1. Set up GitHub Secrets (one-time)
# 2. Push code
git push origin main

# That's it! GitHub Actions will:
# ✅ Install Node.js, PM2, Nginx automatically
# ✅ Deploy application
# ✅ Start services
```

**No manual setup needed!** 🎉

---

### **Option B: Manual Setup First** (Old Way)

Run setup script once on EC2, then deploy:

```bash
# 1. SSH to EC2
ssh -i key.pem ubuntu@ec2-ip

# 2. Clone repo
git clone https://github.com/himanshu077/smartcontact-ai.git
cd smartcontact-ai/scripts

# 3. Run server setup
chmod +x setup-server.sh
./setup-server.sh

# 4. Then deploy from local machine
git push origin main
```

---

## 📦 What Each Script Does

### 1. **`setup-server.sh`** - Main Server Setup

**Installs:**

- ✅ Node.js 20.9.0 via NVM
- ✅ PM2 process manager
- ✅ Nginx web server
- ✅ 2GB swap memory
- ✅ UFW firewall
- ✅ Fail2ban security

**When to use:**

- ✅ Fresh EC2 instance (first time)
- ✅ Broken Node.js/PM2 installation (repair)
- ✅ **NOW AUTO-RUNS** on first deployment

**How to run manually:**

```bash
cd ~/smartcontact-ai/scripts
chmod +x setup-server.sh
./setup-server.sh
```

**Time:** ~10 minutes

---

### 2. **`setup-postgres.sh`** - PostgreSQL Database

**Installs:**

- ✅ PostgreSQL 15
- ✅ Optimized configuration
- ✅ Database + user creation
- ✅ Backup directory setup
- ✅ Performance monitoring

**When to use:**

- ✅ Want self-hosted database (instead of Supabase)
- ✅ Production cost optimization
- ⚠️ **OPTIONAL** - Not auto-installed

**How to run manually:**

```bash
cd ~/smartcontact-ai/scripts
sudo chmod +x setup-postgres.sh
sudo ./setup-postgres.sh
```

**Time:** ~5 minutes
**Note:** Asks for database name, user, password

---

### 3. **`setup-cloudwatch.sh`** - AWS CloudWatch Logging

**Installs:**

- ✅ CloudWatch Agent
- ✅ Log collection (app, database, nginx)
- ✅ System metrics (CPU, memory, disk)
- ✅ 7-day log retention

**When to use:**

- ✅ Want centralized logging in AWS
- ✅ Need performance monitoring
- ✅ Production environment
- ⚠️ **OPTIONAL** - Not auto-installed

**Prerequisites:**

1. Create IAM role in AWS Console
2. Attach role to EC2 instance

**How to run manually:**

```bash
cd ~/smartcontact-ai/scripts
sudo chmod +x setup-cloudwatch.sh
sudo ./setup-cloudwatch.sh
```

**Time:** ~3 minutes (after IAM setup)

---

### 4. **`deploy.sh`** - Deployment Script

**Does:**

- ✅ Checks if Node/PM2/Nginx installed
- ✅ Auto-installs if missing (NEW!)
- ✅ Installs dependencies
- ✅ Runs database migrations
- ✅ Creates database backups
- ✅ Starts/restarts services

**When it runs:**

- ✅ Automatically on `git push origin main`
- ✅ Via GitHub Actions

**How to run manually:**

```bash
cd ~/smartcontact-ai
source scripts/deploy.sh
```

---

### 5. **`master-setup.sh`** - Interactive Menu

**Does:**

- Shows interactive menu
- Lets you pick components
- Runs other scripts for you

**Status:** ⚠️ **OPTIONAL NOW**

- Not needed if using auto-deploy
- Kept for manual installs
- Can be removed if you don't want it

---

## 🔄 How Auto-Installation Works

### On First Deployment:

```
git push origin main
    ↓
GitHub Actions starts
    ↓
Connects to EC2
    ↓
Checks if Node.js installed
    ├─ No → Runs setup-server.sh
    └─ Yes → Skip
    ↓
Checks if PM2 installed
    ├─ No → Installs PM2
    └─ Yes → Skip
    ↓
Checks if Nginx installed
    ├─ No → Installs Nginx
    └─ Yes → Skip
    ↓
Deploys application
    ↓
Runs migrations
    ↓
Starts services
    ↓
✅ Done!
```

### On Subsequent Deployments:

```
git push origin main
    ↓
GitHub Actions starts
    ↓
Everything already installed
    ↓
Just deploys new code
    ↓
Restarts services
    ↓
✅ Done!
```

---

## 📚 Where Documentation Lives

### **Quick Reference:**

| Topic                | Document                     | Description             |
| -------------------- | ---------------------------- | ----------------------- |
| **This Guide**       | `SETUP_OVERVIEW.md`          | What you're reading now |
| **GitHub Secrets**   | `DEPLOYMENT.md`              | What secrets to add     |
| **Database Setup**   | `POSTGRESQL_SIMPLE_SETUP.md` | Database guide          |
| **CloudWatch Setup** | `CLOUDWATCH_QUICK_START.md`  | Logging guide           |
| **Troubleshooting**  | `TROUBLESHOOTING.md`         | Common issues           |

### **Detailed Guides:**

| Topic               | Document              |
| ------------------- | --------------------- |
| Full Deployment     | `DEPLOYMENT.md`       |
| PostgreSQL Complete | `POSTGRESQL_SETUP.md` |
| CloudWatch Complete | `CLOUDWATCH_SETUP.md` |
| Architecture        | `ARCHITECTURE.md`     |
| Development         | `DEVELOPMENT.md`      |

---

## ✅ Required Steps (One-Time Setup)

### **Step 1: GitHub Secrets** (5 minutes)

Go to: `github.com/YOUR_REPO/settings/secrets/actions`

Add these:

```
DATABASE_URL = postgresql://user:pass@host:5432/db
JWT_SECRET = (generate with: openssl rand -hex 64)
AWS_EC2_IP = your-ec2-public-ip
AWS_EC2_USERNAME = ubuntu
AWS_EC2_PEM_KEY = (paste your .pem file contents)
```

**That's the ONLY manual step!**

---

### **Step 2: Deploy** (Automatic)

```bash
git push origin main
```

First deployment will:

1. ✅ Auto-install Node.js, PM2, Nginx
2. ✅ Deploy application
3. ✅ Start services

**Time:** ~15 minutes (first time)

---

## 🎯 Optional Components

### **Want PostgreSQL?** (Instead of Supabase)

```bash
# SSH to EC2
ssh -i key.pem ubuntu@ec2-ip

# Run PostgreSQL setup
cd ~/smartcontact-ai/scripts
sudo ./setup-postgres.sh

# Update GitHub Secret: DATABASE_URL
# Then redeploy: git push origin main
```

**Benefits:**

- ✅ Free (no Supabase cost)
- ✅ Faster (localhost)
- ✅ Full control

---

### **Want CloudWatch Logging?**

**Step 1: Create IAM Role** (5 min in AWS Console)

- See: `CLOUDWATCH_QUICK_START.md` for detailed steps

**Step 2: Install Agent** (3 min)

```bash
# SSH to EC2
cd ~/smartcontact-ai/scripts
sudo ./setup-cloudwatch.sh
```

**Benefits:**

- ✅ Centralized logs in AWS
- ✅ Search and filter logs
- ✅ Performance metrics
- ✅ Alerts

**Cost:** ~$10-12/month

---

## 🗂️ File Locations on EC2

After deployment, files are here:

```
/home/ubuntu/
├── smartcontact-ai/              # Git repo
│   └── scripts/                  # Setup scripts
│
├── apps/
│   └── smartcontactai/           # Deployed application
│       ├── backend/              # Backend code
│       ├── frontend/             # Frontend code
│       ├── logs/                 # Application logs
│       ├── backups/              # Database backups
│       ├── ecosystem.config.js   # PM2 config
│       └── deploy.sh             # Deploy script
│
└── logs/                         # PM2 logs (legacy)
```

---

## 🔧 Manual Operations

### **Check Status:**

```bash
# Application
pm2 status
pm2 logs

# Services
systemctl status nginx
systemctl status postgresql  # if installed

# Disk space
df -h

# Memory
free -h
```

### **Restart Services:**

```bash
# Restart application
pm2 restart all

# Restart Nginx
sudo systemctl restart nginx

# Restart PostgreSQL
sudo systemctl restart postgresql
```

### **Database Backup:**

```bash
cd ~/apps/smartcontactai/backend
npm run db:backup
npm run db:backup:list
```

### **View Logs:**

```bash
# Application logs
pm2 logs
tail -f ~/apps/smartcontactai/logs/backend-out.log

# Nginx logs
sudo tail -f /var/log/nginx/access.log

# PostgreSQL logs
sudo tail -f /var/log/postgresql/postgresql-*.log
```

---

## 🎓 Decision Tree

**Choose your setup approach:**

```
Do you want fully automatic setup?
├─ Yes → Use Option A (Auto-deploy)
│   └─ Just set GitHub Secrets and push
│
└─ No → Use Option B (Manual first)
    ├─ Run setup-server.sh once
    └─ Then deploy normally

Do you want self-hosted PostgreSQL?
├─ Yes → Run setup-postgres.sh
│   └─ Update DATABASE_URL in GitHub Secrets
│
└─ No → Keep using Supabase
    └─ Nothing to do

Do you want CloudWatch logging?
├─ Yes → Setup IAM role + run setup-cloudwatch.sh
│   └─ Cost: ~$10-12/month
│
└─ No → Use local logs (free)
    └─ Access via SSH: tail -f logs
```

---

## 💡 Recommendations

### **For Testing/Development:**

```
✅ Use Option A (Auto-deploy)
✅ Keep Supabase for database
✅ Skip CloudWatch
✅ Total cost: ~$5-10/month (EC2 only)
```

### **For Production:**

```
✅ Use Option A (Auto-deploy)
✅ Add PostgreSQL (self-hosted)
✅ Add CloudWatch (monitoring)
✅ Total cost: ~$20-25/month (EC2 + CloudWatch)
```

---

## 🚀 Quick Commands Reference

```bash
# Deploy application
git push origin main

# Check status
pm2 status

# View logs
pm2 logs

# Restart application
pm2 restart all

# Create database backup
npm run db:backup

# Restore database
npm run db:restore:latest

# Check server resources
df -h && free -h
```

---

## 📞 Need Help?

1. **Setup issues:** See `TROUBLESHOOTING.md`
2. **Database setup:** See `POSTGRESQL_SIMPLE_SETUP.md`
3. **CloudWatch setup:** See `CLOUDWATCH_QUICK_START.md`
4. **Deployment issues:** Check GitHub Actions logs
5. **Application errors:** Check `pm2 logs`

---

## ✨ Summary

**What's Automatic:**

- ✅ Node.js installation
- ✅ PM2 installation
- ✅ Nginx installation
- ✅ Application deployment
- ✅ Service restarts

**What's Optional (Manual):**

- ⚠️ PostgreSQL (run `setup-postgres.sh`)
- ⚠️ CloudWatch (run `setup-cloudwatch.sh`)

**What You Do:**

1. Set GitHub Secrets (one time)
2. Push code (`git push origin main`)
3. Done!

**Everything else is automatic!** 🎉

---

**Start here:** Set up GitHub Secrets → Push code → Application deployed!
