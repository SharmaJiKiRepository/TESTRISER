# Deployment Guide

## Deployment Script Behavior

This document explains which scripts run on **first deployment** vs **every deployment**.

### Scripts That Run ONLY on First Deployment

These scripts have built-in checks and will skip if already set up:

| Script                        | Function                    | Check Logic                                                               |
| ----------------------------- | --------------------------- | ------------------------------------------------------------------------- |
| `setup_swap()`                | Creates 2GB swap file       | Checks if `/swapfile` exists                                              |
| `check_postgresql()`          | Installs PostgreSQL         | Only installs if `psql` command not found AND DATABASE_URL uses localhost |
| `seed_database()`             | Seeds demo users            | **NEW**: Checks if users table has any records. Skips if found.           |
| `setup_nginx()`               | Installs & configures Nginx | Only installs if `nginx` command not found                                |
| `check_cloudwatch()`          | Installs CloudWatch Agent   | Only installs if agent not found                                          |
| `auto_install_dependencies()` | Installs Node.js, PM2       | Only installs if commands not found                                       |

### Scripts That Run on EVERY Deployment (When Triggered)

These run based on what changed in your code:

| Script                    | When It Runs                | Why                              |
| ------------------------- | --------------------------- | -------------------------------- |
| `install_backend_deps()`  | Backend files changed       | Installs updated npm packages    |
| `install_frontend_deps()` | Frontend files changed      | Installs updated npm packages    |
| `backup_database()`       | Backend changed             | Creates backup before migrations |
| `run_migrations()`        | Backend changed             | Applies database schema changes  |
| `start_services()`        | Backend OR Frontend changed | Restarts PM2 services            |

## Environment Variables for Manual Control

### Force Database Seeding

If you want to re-seed the database even if it has users:

```bash
FORCE_SEED=true npm run seed:prod
```

This is useful when:

- You want to reset demo accounts
- You've manually deleted users
- Testing seed script changes

## Deployment Workflow

### First Deployment

When you deploy for the **first time**, the workflow will:

1. ✅ Create swap file (2GB)
2. ✅ Install Node.js & PM2 (if not present)
3. ✅ Install PostgreSQL (if DATABASE_URL uses localhost)
4. ✅ Create application directories
5. ✅ Install backend dependencies
6. ✅ Run database migrations
7. ✅ **Seed demo users** (admin & student)
8. ✅ Install frontend dependencies
9. ✅ Start PM2 services
10. ✅ Install & configure Nginx
11. ✅ Install CloudWatch Agent (if IAM role exists)

**Output:**

```
✅ Admin user created: admin@testriser.com
✅ Student user created: student@testriser.com

📋 Demo Credentials (Use these to login):
┌─────────────────────────────────────────────────┐
│ Admin:   admin@testriser.com / admin123         │
│ Student: student@testriser.com / student123     │
└─────────────────────────────────────────────────┘
```

### Subsequent Deployments

On **every deployment after the first**, the workflow will:

1. ⏭️ Skip swap setup (already exists)
2. ⏭️ Skip Node.js/PM2 install (already installed)
3. ⏭️ Skip PostgreSQL install (already installed)
4. ✅ Create backup of database
5. ✅ Install backend dependencies (if backend changed)
6. ✅ Run database migrations (if backend changed)
7. ⏭️ **Skip seeding** (users already exist)
8. ✅ Install frontend dependencies (if frontend changed)
9. ✅ Restart PM2 services (if code changed)
10. ⏭️ Skip Nginx install (already installed)
11. ⏭️ Skip CloudWatch install (already installed)

**Output:**

```
ℹ️  Database already seeded (2 users found)
   Skipping seed to prevent duplicates
   Use FORCE_SEED=true to force re-seeding

📊 Current users in database:
  - admin@testriser.com (admin)
  - student@testriser.com (student)
```

## Smart Deployment (Change Detection)

The deployment workflow detects which files changed and only deploys those components:

```yaml
# Example: Only frontend changed
Backend changed: false # ⏭️ Skips backend build & install
Frontend changed: true # ✅ Builds & deploys frontend
Nginx changed: false # ⏭️ Skips nginx config update
```

This makes deployments **faster** and **safer** by only touching what changed.

## Manual Deployment Commands

### Check what will be deployed

```bash
git diff --name-only HEAD^ HEAD
```

### Deploy specific tag

Use the GitHub Actions UI to manually trigger deployment:

- Go to Actions > Deploy to AWS EC2
- Click "Run workflow"
- Enter deployment tag (e.g., `deploy-20251113-123456`)

### Force re-seed database

SSH into server and run:

```bash
cd ~/apps/testriser/backend
FORCE_SEED=true npm run seed:prod
```

### Rollback deployment

If something goes wrong:

```bash
cd ~/apps/testriser
./scripts/rollback.sh
```

This will:

1. Show last 10 deployment tags
2. Ask which one to rollback to
3. Checkout that version
4. Restart services

## Troubleshooting

### Seed keeps running every deployment

Check the seed script output:

```bash
tail -f ~/logs/deployment-*.log | grep -A 5 "Seeding"
```

If you see "Database already seeded" but it still runs, the seed script is working correctly - it's just checking and skipping.

### Want to reset demo users

```bash
cd ~/apps/testriser/backend
# Delete existing demo users
npm run db:studio  # Open Drizzle Studio and delete users manually
# OR via SQL
psql $DATABASE_URL -c "DELETE FROM users WHERE email LIKE '%@testriser.com';"
# Re-seed
FORCE_SEED=true npm run seed:prod
```

### PostgreSQL installs every time

This means the check is failing. Debug with:

```bash
command -v psql  # Should show path if installed
echo $DATABASE_URL  # Check if it points to localhost
```

If DATABASE_URL uses remote database (Supabase, AWS RDS), PostgreSQL won't install (not needed).

## Best Practices

1. **Never delete swap file** - It's needed for memory-constrained instances
2. **Don't force-seed in production** - Only use for dev/staging
3. **Always create database backup** - Happens automatically before migrations
4. **Review deployment logs** - Check `~/logs/deployment-*.log` after each deploy
5. **Test rollback procedure** - Make sure you can rollback before you need to

## Demo Credentials

After first deployment, use these credentials to test:

- **Admin Panel**: admin@testriser.com / admin123
- **Student App**: student@testriser.com / student123

⚠️ **Change these passwords in production!**
