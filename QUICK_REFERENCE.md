# SmartContact AI - Quick Reference

Last reviewed complete analysis on: 2025-01-04

---

## 🚀 Quick Access

### For Next Time Setup

**Main Resources:**

- [SETUP.md](./SETUP.md) - Complete setup guide
- [docs/SETUP_OVERVIEW.md](./docs/SETUP_OVERVIEW.md) - Detailed overview

Guides cover:

- ✅ Complete new project setup
- ✅ Local development setup
- ✅ Production AWS EC2 deployment
- ✅ Adding new features
- ✅ Troubleshooting
- ✅ Database changes

---

## 📋 Your Current Setup

### Technology Stack

- **Frontend:** Next.js 15 (React 19), TypeScript, Tailwind CSS
- **Backend:** Express.js, TypeScript, Drizzle ORM
- **Database:** PostgreSQL (Supabase)
- **Infrastructure:** AWS EC2, Nginx, PM2
- **CI/CD:** GitHub Actions (2 workflows: ci.yml, deploy.yml)

### GitHub Workflows

1. **ci.yml** - Quality checks (lint, type-check, security, database validation)
2. **deploy.yml** - Smart deployment (only rebuilds what changed)

### Demo Users

- Admin: `admin@smartcontact.ai` / `admin123`
- Buyer: `buyer@company.com` / `buyer123`

---

## 🎯 Common Commands

### Local Development

```bash
# Start everything
npm run dev                    # From root (both services)

# Backend only
cd backend && npm run dev

# Frontend only
cd frontend && npm run dev

# Database
cd backend
npm run db:push                # Push schema
npm run seed                   # Seed demo users
npm run db:studio              # Open GUI

# Kill stuck ports
npm run kill:ports             # From root
```

### Production

```bash
# SSH to server
ssh -i key.pem ubuntu@EC2_IP

# Check services
pm2 status
pm2 logs
sudo systemctl status nginx

# Restart
pm2 restart all
sudo systemctl restart nginx

# Health check
curl http://localhost/health
```

### Deployment

```bash
# Automatic (push to main)
git push origin main

# Manual (on server)
cd ~/apps/smartcontactai
./deploy.sh
```

---

## 📚 Documentation Structure

### Root Level

- `README.md` - Project overview
- `SETUP.md` - Complete setup guide
- `QUICK_REFERENCE.md` - This file

### docs/ Folder

- `SETUP_OVERVIEW.md` - What each script does
- `ARCHITECTURE.md` - System design
- `DEVELOPMENT.md` - Dev workflow
- `DEPLOYMENT.md` - AWS deployment
- `OPERATIONS.md` - Production operations
- `TROUBLESHOOTING.md` - Common issues
- `README.md` - Documentation index

---

## 🔑 Environment Variables

### Backend (.env)

```env
NODE_ENV=development
PORT=5000
DATABASE_URL="postgresql://..."
JWT_SECRET="openssl rand -hex 64"
JWT_EXPIRES_IN="7d"
FRONTEND_URL="http://localhost:3000"
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL="http://localhost:5000"
```

### GitHub Secrets (Production)

- `AWS_EC2_IP`
- `AWS_EC2_USERNAME`
- `AWS_EC2_PEM_KEY`
- `DATABASE_URL`
- `JWT_SECRET`

---

## 🎨 Architecture

```
Internet
   ↓
EC2 Port 80 (Nginx)
   ↓
PM2 Process Manager
   ├─ Frontend (localhost:3000) - Next.js
   └─ Backend (localhost:5000) - Express
         ↓
   PostgreSQL (Supabase)
```

### Routes

- `/` → Frontend
- `/api/*` → Backend
- `/health` → Health check
- `/api-docs` → Swagger

---

## 🚨 Quick Troubleshooting

### Issue: Ports in use

```bash
npm run kill:ports
```

### Issue: Database connection failed

```bash
# Check .env DATABASE_URL
cd backend && cat .env | grep DATABASE_URL
```

### Issue: Frontend can't reach API

```bash
# .env.local should be:
NEXT_PUBLIC_API_URL="http://localhost:5000"
# NOT: http://localhost:5000/api (frontend adds /api)
```

### Issue: PM2 services down

```bash
pm2 restart all
pm2 logs
```

### Issue: Nginx errors

```bash
sudo nginx -t
sudo systemctl restart nginx
sudo tail -f /var/log/nginx/error.log
```

---

## 💡 Next Time You Setup

### Quick Setup

1. Follow [SETUP.md](./SETUP.md) for complete guide
2. Follow [docs/SETUP_OVERVIEW.md](./docs/SETUP_OVERVIEW.md) for script details
3. Follow [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) for production

---

## 📊 Project Stats

- **Total Workflows:** 2 (ci.yml, deploy.yml)
- **Documentation Files:** 8 comprehensive guides
- **Demo Users:** 2 (admin + buyer)
- **Deployment Time:** 2-3 minutes (subsequent), 5-10 minutes (first)
- **Setup Time:** 5 minutes (local), 10-15 minutes (production)

---

## 🔗 Important Links

- **Repository:** https://github.com/himanshu077/smartcontact-ai
- **GitHub Actions:** Actions tab in repo
- **Setup Guide:** [SETUP.md](./SETUP.md) ⭐

---

**Pro Tip:** Bookmark [SETUP.md](./SETUP.md) and [docs/SETUP_OVERVIEW.md](./docs/SETUP_OVERVIEW.md) - they have everything you need for quick setup!
