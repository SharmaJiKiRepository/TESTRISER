# SmartContact AI

Modern full-stack application with Next.js, Express, and PostgreSQL, deployed on AWS EC2 with automated CI/CD.

---

## Quick Start

### Local Development

```bash
# Backend
cd backend
npm install && cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET
npm run db:push && npm run seed && npm run dev

# Frontend (new terminal)
cd frontend
npm install && cp .env.example .env.local
npm run dev
```

**Access:** http://localhost:3000
**Login:** `admin@smartcontact.ai` / `admin123`

### Production Deployment (EC2)

**🚀 Automatic Setup (Recommended):**

```bash
# 1. Set GitHub Secrets (one-time)
#    See SETUP.md for details

# 2. Push code
git push origin main

# That's it! Everything installs automatically on first deployment.
```

**⚡ Manual Setup (Optional):**

```bash
# SSH to EC2
ssh -i key.pem ubuntu@your-ec2-ip

# Clone repo
git clone https://github.com/himanshu077/smartcontact-ai.git
cd smartcontact-ai/scripts

# Run server setup
chmod +x setup-server.sh
./setup-server.sh

# Then deploy
git push origin main
```

**📚 Complete Guide:** See **[SETUP.md](SETUP.md)** ← Start here!

---

## Tech Stack

**Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS
**Backend:** Express.js, TypeScript, Drizzle ORM, JWT Auth
**Database:** PostgreSQL (Supabase)
**Infrastructure:** AWS EC2, Nginx, PM2
**CI/CD:** GitHub Actions

---

## Documentation

### 🟢 Start Here (Quick Guides)

| Guide                                                                  | Description                              | Time   |
| ---------------------------------------------------------------------- | ---------------------------------------- | ------ |
| **[SETUP.md](./SETUP.md)**                                             | 📘 **START HERE** - Complete setup guide | 5 min  |
| **[Setup Overview](./docs/SETUP_OVERVIEW.md)**                         | 📋 What each script does                 | 10 min |
| **[PostgreSQL Simple Setup](./docs/POSTGRESQL_SIMPLE_SETUP.md)**       | 🗄️ Database setup made easy              | 10 min |
| **[CloudWatch Quick Start](./docs/CLOUDWATCH_QUICK_START.md)**         | 📊 Logging in 10 minutes                 | 10 min |
| **[Database Credentials Guide](./docs/DATABASE_CREDENTIALS_GUIDE.md)** | 🔑 Where to add DB username/password     | 2 min  |

### 🟡 Detailed Guides

| Guide                                              | Description                           |
| -------------------------------------------------- | ------------------------------------- |
| **[Deployment](./docs/DEPLOYMENT.md)**             | Full production deployment process    |
| **[PostgreSQL Setup](./docs/POSTGRESQL_SETUP.md)** | Complete PostgreSQL guide (50+ pages) |
| **[CloudWatch Setup](./docs/CLOUDWATCH_SETUP.md)** | Complete CloudWatch guide (50+ pages) |
| **[Development](./docs/DEVELOPMENT.md)**           | Local development workflow            |

### 🔵 Reference Docs

| Guide                                            | Description                     |
| ------------------------------------------------ | ------------------------------- |
| **[Architecture](./docs/ARCHITECTURE.md)**       | System design and tech stack    |
| **[Operations](./docs/OPERATIONS.md)**           | Managing production environment |
| **[Troubleshooting](./docs/TROUBLESHOOTING.md)** | Common issues and solutions     |

---

## Project Structure

```
smartcontact-ai/
├── backend/          # Express API server
├── frontend/         # Next.js application
├── config/           # Nginx configuration
├── scripts/          # Deployment scripts
└── docs/             # Documentation
```

---

## Features

- Role-based authentication (Admin/Buyer)
- Protected routes with JWT
- PostgreSQL with Drizzle ORM
- Automated CI/CD pipeline
- Zero-downtime deployments
- PM2 process management
- Nginx reverse proxy
- Health monitoring

---

## License

MIT
