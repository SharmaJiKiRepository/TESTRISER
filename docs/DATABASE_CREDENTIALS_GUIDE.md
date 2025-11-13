# Database Credentials - Simple Guide

## ❓ Where Do I Add Database Username and Password?

**Answer**: You add them in **ONE place only** - the `DATABASE_URL` environment variable.

---

## 📍 The ONE Place: DATABASE_URL

### Format:

```
DATABASE_URL="postgresql://USERNAME:PASSWORD@HOST:PORT/DATABASE"
```

### Example (Your Current Supabase):

```
DATABASE_URL="postgresql://postgres.agcidjuvpuqfqnqshxma:Himanshu%40202%23@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres"
                          ^^^^^^^^^^^^^^^^^^^^ ^^^^^^^^^^^^^^
                               USERNAME           PASSWORD
```

### Example (Self-Hosted PostgreSQL):

```
DATABASE_URL="postgresql://smartcontact_user:MySecurePass123@localhost:5432/smartcontact_ai"
                          ^^^^^^^^^^^^^^^^^^^ ^^^^^^^^^^^^^^^
                               USERNAME           PASSWORD
```

---

## 💾 Where is DATABASE_URL Stored?

### 1. **Local Development** (Your Computer)

**File**: `backend/.env`

```bash
# backend/.env
DATABASE_URL="postgresql://postgres.agcidjuvpuqfqnqshxma:Himanshu%40202%23@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres"
```

This is for when you run:

```bash
npm run dev
npm run db:studio
npm run db:backup
```

### 2. **Production/EC2** (Your Server)

**File**: `~/apps/smartcontactai/backend/.env` (on EC2)

Created automatically by GitHub Actions during deployment from GitHub Secrets.

You can also check/edit it manually:

```bash
# SSH to EC2
ssh -i your-key.pem ubuntu@your-ec2-ip

# View the file
cat ~/apps/smartcontactai/backend/.env
```

### 3. **GitHub Secrets** (For Deployment)

**Location**: GitHub Repository Settings

Path: `Settings → Secrets and variables → Actions → DATABASE_URL`

**How to update**:

1. Go to your GitHub repo: https://github.com/himanshu077/smartcontact-ai
2. Click **Settings** (top menu)
3. Click **Secrets and variables** → **Actions** (left sidebar)
4. Find `DATABASE_URL` in the list
5. Click **Update**
6. Paste new value
7. Click **Update secret**

---

## 🔄 How Credentials Flow

```
┌─────────────────────────────────────────────────────────────┐
│                     DEVELOPMENT                             │
│                                                             │
│  backend/.env  →  DATABASE_URL  →  Backup Scripts          │
│                                 →  Drizzle ORM             │
│                                 →  Migrations              │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                     PRODUCTION                              │
│                                                             │
│  GitHub Secrets  →  GitHub Actions  →  Creates .env on EC2 │
│                                                             │
│  EC2: ~/apps/smartcontactai/backend/.env                   │
│        ↓                                                    │
│   Backend reads DATABASE_URL                               │
│        ↓                                                    │
│   Connects to PostgreSQL                                   │
└─────────────────────────────────────────────────────────────┘
```

---

## ✅ So Where Do You Add Credentials?

### Scenario 1: Using Supabase (Current)

**Already done!** You have:

- ✅ Local: `backend/.env` has Supabase URL
- ✅ GitHub Secrets: `DATABASE_URL` has Supabase URL

**Backup scripts will work automatically.**

### Scenario 2: Switching to Self-Hosted PostgreSQL

After running `sudo ./scripts/setup-postgres.sh`, you get:

```
DATABASE_URL="postgresql://smartcontact_user:ABC123xyz@localhost:5432/smartcontact_ai"
```

**Add this in 2 places**:

1. **GitHub Secrets**:
   - Go to repo Settings → Secrets → Actions
   - Update `DATABASE_URL` with new value
   - This is used by deployments

2. **Local .env** (if you want to access production DB locally):
   - Edit `backend/.env`
   - Add/update `DATABASE_URL`
   - This is for local Drizzle Studio access via SSH tunnel

---

## 🔐 Password Special Characters

If your password has special characters, URL-encode them:

| Character | URL Encoded |
| --------- | ----------- |
| @         | %40         |
| #         | %23         |
| $         | %24         |
| %         | %25         |
| &         | %26         |
| :         | %3A         |
| /         | %2F         |
| ?         | %3F         |
| space     | %20         |

**Example**:

```
Password: Himanshu@202#
Encoded:  Himanshu%40202%23

DATABASE_URL="postgresql://user:Himanshu%40202%23@host:5432/db"
```

---

## 🎯 Quick Reference

### What reads DATABASE_URL?

1. ✅ Backend application (Express server)
2. ✅ Drizzle ORM (database queries)
3. ✅ Migrations (`npm run db:push`)
4. ✅ Backup script (`npm run db:backup`)
5. ✅ Restore script (`npm run db:restore`)
6. ✅ Seed script (`npm run seed`)
7. ✅ Drizzle Studio (`npm run db:studio`)

**All these read from the same place!**

### You DON'T need to add credentials:

- ❌ No separate username/password fields
- ❌ No database.config.js file
- ❌ No drizzle.config.ts changes
- ❌ No hardcoded credentials in code

**Everything uses DATABASE_URL!**

---

## 📝 Example: Complete Setup

### Using Supabase (Current)

```bash
# Local: backend/.env
DATABASE_URL="postgresql://postgres.agcidjuvpuqfqnqshxma:Himanshu%40202%23@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres"

# GitHub Secrets
DATABASE_URL = "postgresql://postgres.agcidjuvpuqfqnqshxma:Himanshu%40202%23@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres"
```

### Using Self-Hosted PostgreSQL

```bash
# Local: backend/.env (for SSH tunnel access)
DATABASE_URL="postgresql://smartcontact_user:MyPassword123@localhost:5432/smartcontact_ai"

# GitHub Secrets (for production deployment)
DATABASE_URL = "postgresql://smartcontact_user:MyPassword123@localhost:5432/smartcontact_ai"

# EC2: ~/apps/smartcontactai/backend/.env (auto-created from GitHub Secrets)
DATABASE_URL="postgresql://smartcontact_user:MyPassword123@localhost:5432/smartcontact_ai"
```

---

## 🚨 Security Important!

1. **Never commit** `.env` file to Git
   - ✅ Already in `.gitignore`

2. **Never share** your DATABASE_URL publicly
   - Contains password

3. **Use GitHub Secrets** for production
   - ✅ Encrypted storage
   - ✅ Not visible in logs

4. **Use strong passwords**
   - ✅ Let `setup-postgres.sh` generate them
   - Example: `openssl rand -base64 32`

---

## ❓ FAQ

**Q: Do I need to edit drizzle.config.ts?**
A: No, it already reads from `DATABASE_URL`

**Q: Do backup scripts need separate credentials?**
A: No, they read from `DATABASE_URL`

**Q: What if I change the password?**
A: Update `DATABASE_URL` in GitHub Secrets and local `.env`

**Q: How do I test if credentials work?**
A: Run `npm run db:backup` - if it works, credentials are correct

**Q: Where is DATABASE_URL on EC2?**
A: `~/apps/smartcontactai/backend/.env` (auto-created during deployment)

---

## 🎉 Summary

**ONE environment variable**: `DATABASE_URL`

**TWO locations**:

1. GitHub Secrets (for production deployment)
2. Local `.env` (for development)

**ZERO separate username/password fields needed!**

Everything is automated. Just update `DATABASE_URL` and you're done! ✅
