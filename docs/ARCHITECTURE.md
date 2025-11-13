# Architecture

System architecture and technical stack for SmartContact AI.

---

## System Overview

```
Internet
    ↓
AWS EC2 (Ubuntu 24.04)
    ↓
Nginx (Port 80) ← Reverse Proxy
    ├→ / → Frontend (localhost:3000) - Next.js
    ├→ /api → Backend (localhost:5000) - Express
    ├→ /health → Backend health check
    └→ /api-docs → Swagger documentation
         ↓
    PostgreSQL (Supabase)
```

---

## Technology Stack

### Frontend

- Next.js 15 (React 19, TypeScript)
- Tailwind CSS
- Server & Client Components

### Backend

- Express.js (TypeScript)
- Drizzle ORM
- JWT Authentication
- Swagger API Docs

### Infrastructure

- Nginx (Reverse Proxy)
- PM2 (Process Manager)
- PostgreSQL (Supabase)
- AWS EC2

---

## API Endpoints

```
POST   /api/auth/signup       User registration
POST   /api/auth/signin       User login
GET    /api/auth/me           Get current user
POST   /api/admin/users       Admin: Create user
GET    /api/admin/users       Admin: List users
GET    /api/buyer/profile     Buyer: Get profile
GET    /health                Health check
GET    /api-docs              Swagger docs
```

---

## Port Configuration

### External (via Nginx on port 80)

- Frontend: `http://EC2_IP/`
- Backend API: `http://EC2_IP/api`
- Health: `http://EC2_IP/health`
- Docs: `http://EC2_IP/api-docs`

### Internal (PM2)

- Frontend: `localhost:3000`
- Backend: `localhost:5000`

---

## Project Structure

```
smartcontact-ai/
├── backend/
│   ├── src/
│   │   ├── config/        # Constants & configuration
│   │   ├── db/            # Drizzle schema & migrations
│   │   ├── middleware/    # Auth, error handling
│   │   ├── routes/        # API routes
│   │   ├── utils/         # Helper functions
│   │   └── server.ts      # Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/           # Next.js pages
│   │   ├── components/    # React components
│   │   └── lib/           # Utilities
│   └── package.json
├── config/
│   └── nginx/
│       └── smartcontact.conf
├── scripts/
│   ├── setup-server.sh    # First-time server setup
│   └── deploy.sh          # Deployment script
└── docs/
    └── README.md          # Documentation index
```

---

## Code Standards

### Backend

- TypeScript strict mode
- Centralized constants in `config/constants.ts`
- Utility functions in `utils/`
- RESTful API design
- Swagger documentation

### Frontend

- TypeScript strict mode
- Server components by default
- Client components when needed (use 'use client')
- Tailwind for styling
- Role-based routing (admin/buyer)
