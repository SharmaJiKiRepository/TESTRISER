# PostgreSQL Simple Setup Guide (For Existing Apache Server)

Since you already have Apache server set up, this is a simplified guide for adding PostgreSQL with backups.

## Quick Setup Overview

You need to add database credentials in **ONE place only**: GitHub Secrets

The backup scripts will automatically read credentials from `DATABASE_URL` environment variable.

---

## 📝 Database Credentials - Where to Add?

### Your Current Supabase URL (from .env):

```bash
DATABASE_URL="postgresql://postgres.agcidjuvpuqfqnqshxma:Himanshu%40202%23@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres"
```

This is already stored in:

1. ✅ **Local**: `backend/.env` (for development)
2. ✅ **GitHub Secrets**: `DATABASE_URL` (for production deployment)

**No other place needed!** The backup scripts automatically use this.

---

## 🎯 Two Options for You

### **Option 1: Keep Supabase (Easiest - Recommended)**

You can keep using Supabase and just add the backup functionality:

```bash
# The backup scripts work with Supabase too!
npm run db:backup        # Creates backup from Supabase
npm run db:backup:list   # Lists all backups
npm run db:restore       # Restores backup
```

**✅ Advantages:**

- No server setup needed
- Supabase handles everything
- Backups still work
- Already configured

**❌ Disadvantages:**

- Monthly cost for Supabase
- External dependency

---

### **Option 2: Self-Hosted PostgreSQL on EC2**

Install PostgreSQL on your existing EC2 server (the one with Apache).

#### Step 1: Install PostgreSQL (5 minutes)

```bash
# SSH to your EC2 server
ssh -i your-key.pem ubuntu@your-ec2-ip

# Navigate to project
cd ~/apps/smartcontactai

# Make script executable
chmod +x scripts/setup-postgres.sh

# Run installation
sudo ./scripts/setup-postgres.sh
```

**The script will ask you for**:

- Database name (press Enter for default: `smartcontact_ai`)
- Database user (press Enter for default: `smartcontact_user`)
- Database password (press Enter to auto-generate a strong password)

**At the end, you'll see**:

```
Database Name: smartcontact_ai
Database User: smartcontact_user
Database Password: [auto-generated-password]

Connection String:
DATABASE_URL="postgresql://smartcontact_user:password@localhost:5432/smartcontact_ai"
```

#### Step 2: Save the Credentials

**IMPORTANT**: Copy the `DATABASE_URL` shown above!

Then delete the temp file:

```bash
sudo rm /tmp/db_credentials.txt
```

#### Step 3: Update GitHub Secrets

1. Go to your GitHub repo
2. Click: **Settings** → **Secrets and variables** → **Actions**
3. Find `DATABASE_URL` secret
4. Click **Update**
5. Paste the new connection string from Step 2
6. Click **Update secret**

#### Step 4: Deploy

```bash
# From your local machine
git push origin main
```

The deployment will:

- ✅ Create automatic backup before deployment
- ✅ Run database migrations
- ✅ Start services

**Done!** PostgreSQL is now running on your server.

---

## 🔄 Database Backups

### Configuration

**Backup Retention**: Last **5 backups** (as you requested)
**Backup Location**: `~/apps/smartcontactai/backups/database/`

### When Backups Happen

1. **Automatic**: Before each deployment (when backend code changes)
2. **Manual**: Anytime you run `npm run db:backup`

### Manual Backup Commands

```bash
# SSH to your EC2 server
ssh -i your-key.pem ubuntu@your-ec2-ip
cd ~/apps/smartcontactai/backend

# Create backup
npm run db:backup

# List all backups
npm run db:backup:list

# You'll see:
# 1. backup_2025-11-04_12-30-45.sql
#    Size: 2.5 MB
#    Created: Nov 4, 2025 12:30:45
#
# 2. backup_2025-11-03_10-15-30.sql
#    Size: 2.4 MB
#    Created: Nov 3, 2025 10:15:30
# ...
```

### Restore from Backup

```bash
# SSH to your server
ssh -i your-key.pem ubuntu@your-ec2-ip
cd ~/apps/smartcontactai/backend

# List backups first
npm run db:backup:list

# Restore specific backup
npm run db:restore -- --file backup_2025-11-04_12-30-45.sql

# Or restore latest
npm run db:restore:latest
```

**Safety**: The restore script automatically creates a safety backup before restoring!

---

## 🖥️ Database Viewer (Drizzle Studio)

### View Your Database Data

#### For Development (Local)

```bash
cd backend
npm run db:studio
```

Open: http://localhost:4983

#### For Production (Your EC2 Server)

You need an SSH tunnel (secure way to access production):

**Terminal 1** (Create SSH tunnel):

```bash
ssh -L 5432:localhost:5432 -i your-key.pem ubuntu@your-ec2-ip
```

Keep this running!

**Terminal 2** (Run Drizzle Studio):

```bash
# Set the database URL (use your actual credentials)
export DATABASE_URL="postgresql://smartcontact_user:password@localhost:5432/smartcontact_ai"

cd backend
npm run db:studio:prod
```

Open: http://localhost:4983

You can now view/edit production database!

---

## 📊 Apache Integration

Your Apache server continues to work normally. The flow is:

```
Internet → Apache (Port 80/443)
              ↓
          Reverse Proxy
              ↓
          Node.js Backend (Port 5000)
              ↓
          PostgreSQL (Port 5432, localhost only)
```

**No Apache configuration changes needed!**

PostgreSQL runs on `localhost:5432` (not accessible from internet).

---

## ✅ What Gets Backed Up Automatically?

When you push code to GitHub:

```bash
git push origin main
```

**If backend files changed**:

1. ✅ Creates database backup
2. ✅ Deploys new code
3. ✅ Runs migrations (db:push)
4. ✅ Restarts services
5. ✅ Keeps last 5 backups, deletes older ones

**If only frontend changed**:

- No backup (database not affected)
- Just deploys frontend

---

## 🔧 Troubleshooting

### "pg_dump: command not found"

PostgreSQL client tools not installed.

**Fix**:

```bash
# On EC2
sudo apt update
sudo apt install postgresql-client-15
```

### "Connection refused"

PostgreSQL not running.

**Fix**:

```bash
sudo systemctl status postgresql
sudo systemctl start postgresql
```

### "Authentication failed"

Wrong password in DATABASE_URL.

**Fix**:

1. Check `~/apps/smartcontactai/backend/.env` on EC2
2. Verify DATABASE_URL has correct password
3. Password should match what PostgreSQL setup gave you

### Can't access Drizzle Studio

**Fix**:

```bash
# Make sure SSH tunnel is running
ssh -L 5432:localhost:5432 -i key.pem ubuntu@ec2-ip

# In new terminal, verify DATABASE_URL
echo $DATABASE_URL

# Should show: postgresql://...@localhost:5432/...
```

---

## 📋 Summary - What You Need to Know

### 1. Database Credentials - Add in ONE place only:

**GitHub Secrets** → `DATABASE_URL`

That's it! Everything else reads from this.

### 2. Backups:

- ✅ Automatic before deployment
- ✅ Keeps last **5 backups**
- ✅ Manual: `npm run db:backup`
- ✅ Restore: `npm run db:restore:latest`

### 3. View Database:

- Development: `npm run db:studio`
- Production: SSH tunnel + `npm run db:studio:prod`

### 4. No Apache Changes Needed:

Apache keeps working as-is. PostgreSQL runs in background.

---

## 🚀 Recommended Approach

**For You**: Since you already have server with Apache:

1. **Keep current Supabase setup** for now
2. **Test backup scripts** with Supabase:
   ```bash
   npm run db:backup
   npm run db:backup:list
   ```
3. **Later** (when ready): Migrate to self-hosted PostgreSQL
   - Run `setup-postgres.sh`
   - Update GitHub Secrets
   - Deploy

This way you can test backups without disrupting production!

---

## 🆘 Need Help?

The backup and restore scripts show detailed error messages.

If something fails:

1. Read the error message
2. Check if PostgreSQL is running: `systemctl status postgresql`
3. Verify DATABASE_URL is correct: `echo $DATABASE_URL`
4. Check backups exist: `ls ~/apps/smartcontactai/backups/database/`

---

## Quick Commands Reference

```bash
# Backups
npm run db:backup              # Create backup
npm run db:backup:list         # Show all backups
npm run db:restore:latest      # Restore newest backup

# Database Viewer
npm run db:studio              # Local database
npm run db:studio:prod         # Production (via SSH tunnel)

# Database Management
npm run db:push                # Update schema
npm run seed:prod              # Add demo data
```

That's it! Simple and straightforward. 🎉
