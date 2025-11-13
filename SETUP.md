# SmartContact AI - Setup Instructions

**Simple, one-page guide to get started**

---

## 🚀 Quick Setup (5 Minutes)

### Step 1: GitHub Secrets (One-Time)

Go to: **`github.com/YOUR_REPO/settings/secrets/actions`**

Add these 5 secrets:

| Secret Name          | How to Get Value                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| **DATABASE_URL**     | Your database connection string<br>Example: `postgresql://user:pass@host.supabase.com:5432/postgres` |
| **JWT_SECRET**       | Run: `openssl rand -hex 64`                                                                          |
| **AWS_EC2_IP**       | Your EC2 public IP address                                                                           |
| **AWS_EC2_USERNAME** | Usually: `ubuntu`                                                                                    |
| **AWS_EC2_PEM_KEY**  | Paste entire contents of your `.pem` SSH key file                                                    |

---

### Step 2: Deploy

```bash
git push origin main
```

**That's it!** 🎉

GitHub Actions will automatically:

1. ✅ Install Node.js, PM2, Nginx (if needed)
2. ✅ Deploy your application
3. ✅ Start all services

**First deployment:** ~15 minutes
**Subsequent deployments:** ~3-5 minutes

---

## 🌐 Access Your Application

After deployment completes:

- **Frontend:** `http://YOUR_EC2_IP/`
- **Backend API:** `http://YOUR_EC2_IP/api`
- **API Docs:** `http://YOUR_EC2_IP/api-docs`
- **Health Check:** `http://YOUR_EC2_IP/health`

**Default Login:**

- Email: `admin@smartcontact.ai`
- Password: `admin123`

---

## 📦 What Gets Installed Automatically

On **first deployment**, these are auto-installed:

- ✅ **Node.js** 20.9.0 (via NVM)
- ✅ **PM2** (process manager)
- ✅ **Nginx** (web server)
- ✅ **Swap** memory (2GB)
- ✅ **Firewall** (UFW)

On **every deployment**:

- ✅ Application code updated
- ✅ Dependencies installed
- ✅ Database migrations run
- ✅ Services restarted

---

## 🎯 Optional: Add PostgreSQL Database

**Using Supabase?** Skip this section.

**Want self-hosted database?**

```bash
# 1. SSH to EC2
ssh -i your-key.pem ubuntu@YOUR_EC2_IP

# 2. Run PostgreSQL setup
cd ~/smartcontact-ai/scripts
sudo chmod +x setup-postgres.sh
sudo ./setup-postgres.sh

# Follow prompts to set database name, user, password

# 3. Update GitHub Secret
# Change DATABASE_URL to: postgresql://user:pass@localhost:5432/dbname

# 4. Redeploy
git push origin main
```

**Benefits:**

- Free (no Supabase cost)
- Faster (localhost)
- Full control

**Guide:** See `docs/POSTGRESQL_SIMPLE_SETUP.md`

---

## 📊 Optional: Add CloudWatch Logging

**Want AWS centralized logging?**

**Step 1: Create IAM Role** (5 min in AWS Console)

1. Go to: IAM → Policies → Create policy
2. Use JSON from: `config/cloudwatch/iam-policy.json`
3. Name: `SmartContactAI-CloudWatch-Policy`
4. Create Role → EC2 → Attach policy
5. Name: `SmartContactAI-CloudWatch-Role`
6. EC2 Console → Your instance → Modify IAM role → Attach role

**Step 2: Install Agent** (3 min)

```bash
# SSH to EC2
ssh -i your-key.pem ubuntu@YOUR_EC2_IP

# Run CloudWatch setup
cd ~/smartcontact-ai/scripts
sudo chmod +x setup-cloudwatch.sh
sudo ./setup-cloudwatch.sh
```

**Benefits:**

- Centralized logs in AWS Console
- Search and filter logs
- Performance metrics
- Alerts

**Cost:** ~$10-12/month

**Guide:** See `docs/CLOUDWATCH_QUICK_START.md`

---

## 🔧 Common Commands

```bash
# Check application status
ssh -i key.pem ubuntu@ec2-ip
pm2 status
pm2 logs

# Restart application
pm2 restart all

# Create database backup (if using PostgreSQL)
cd ~/apps/smartcontactai/backend
npm run db:backup

# View backup list
npm run db:backup:list

# Restore from backup
npm run db:restore:latest
```

---

## 📁 Where Things Are

### On EC2:

```
/home/ubuntu/
├── smartcontact-ai/              # Git repo (for setup scripts)
│   └── scripts/
│       ├── setup-server.sh       # Node, PM2, Nginx installer
│       ├── setup-postgres.sh     # PostgreSQL installer
│       ├── setup-cloudwatch.sh   # CloudWatch installer
│       └── deploy.sh             # Deployment script
│
└── apps/smartcontactai/          # Deployed application
    ├── backend/                  # Backend code
    ├── frontend/                 # Frontend code
    ├── logs/                     # Application logs
    └── backups/database/         # Database backups
```

### Logs:

```bash
# Application logs
tail -f ~/apps/smartcontactai/logs/backend-out.log
tail -f ~/apps/smartcontactai/logs/backend-error.log

# PM2 logs
pm2 logs

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# PostgreSQL logs (if installed)
sudo tail -f /var/log/postgresql/postgresql-*.log
```

---

## 🆘 Troubleshooting

### Deployment Failed?

1. **Check GitHub Actions logs:**
   - Go to: `github.com/YOUR_REPO/actions`
   - Click on failed workflow
   - Read error messages

2. **Common issues:**
   - ❌ GitHub Secrets not set → Add them
   - ❌ EC2 not reachable → Check security groups (allow port 22)
   - ❌ Wrong .pem key → Update AWS_EC2_PEM_KEY secret
   - ❌ Out of disk space → SSH and run: `df -h`

### Application Not Starting?

```bash
# SSH to EC2
ssh -i key.pem ubuntu@ec2-ip

# Check logs
pm2 logs

# Check if services running
pm2 status
systemctl status nginx

# Restart
pm2 restart all
sudo systemctl restart nginx
```

### Can't Access Website?

1. **Check EC2 security group:**
   - Allow inbound: Port 80 (HTTP), Port 443 (HTTPS), Port 22 (SSH)

2. **Check if services running:**

   ```bash
   pm2 status  # Should show backend and frontend
   systemctl status nginx  # Should be active (running)
   ```

3. **Check Nginx configuration:**
   ```bash
   sudo nginx -t  # Test config
   sudo systemctl restart nginx  # Restart if needed
   ```

---

## 📚 Documentation

### Quick Guides:

- **[SETUP_OVERVIEW.md](docs/SETUP_OVERVIEW.md)** - Detailed overview of all setup scripts
- **[PostgreSQL Simple Setup](docs/POSTGRESQL_SIMPLE_SETUP.md)** - Database setup
- **[CloudWatch Quick Start](docs/CLOUDWATCH_QUICK_START.md)** - Logging setup
- **[Database Credentials Guide](docs/DATABASE_CREDENTIALS_GUIDE.md)** - Where to add DB creds

### Complete Guides:

- **[DEPLOYMENT.md](docs/DEPLOYMENT.md)** - Full deployment process
- **[POSTGRESQL_SETUP.md](docs/POSTGRESQL_SETUP.md)** - Complete PostgreSQL guide
- **[CLOUDWATCH_SETUP.md](docs/CLOUDWATCH_SETUP.md)** - Complete CloudWatch guide
- **[TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)** - Common issues and fixes

---

## ✅ Setup Checklist

- [ ] GitHub Secrets configured (5 secrets)
- [ ] Code pushed to `main` branch
- [ ] GitHub Actions workflow completed successfully
- [ ] Application accessible at `http://EC2_IP/`
- [ ] Can login with default credentials
- [ ] (Optional) PostgreSQL installed
- [ ] (Optional) CloudWatch configured
- [ ] (Optional) Custom domain configured

---

## 🎉 Summary

**Required Steps:**

1. ✅ Set GitHub Secrets (one time)
2. ✅ Push code: `git push origin main`

**Optional Steps:**

- ⚠️ Install PostgreSQL: `sudo ./scripts/setup-postgres.sh`
- ⚠️ Install CloudWatch: `sudo ./scripts/setup-cloudwatch.sh`

**That's it!** Everything else is automatic.

---

## 💡 Tips

1. **First deployment takes longer** (~15 min) because it installs Node, PM2, Nginx
2. **Subsequent deployments are fast** (~3-5 min) because everything is installed
3. **GitHub Actions shows progress** - watch the logs in real-time
4. **Test locally first** before deploying to production
5. **Keep .pem key safe** - you need it for SSH access

---

## 📞 Need Help?

- Check **[TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)** for common issues
- Review **GitHub Actions logs** for deployment errors
- See **[SETUP_OVERVIEW.md](docs/SETUP_OVERVIEW.md)** for detailed explanations
- SSH to EC2 and check: `pm2 logs` for application errors

---

**Questions?** Check the docs folder for detailed guides on specific topics.

**Ready to deploy?** Set up GitHub Secrets and push your code! 🚀
