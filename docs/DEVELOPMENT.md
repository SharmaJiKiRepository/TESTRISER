# Development Guide

Local development setup and guidelines for SmartContact AI.

---

## Quick Start

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database URL and JWT secret
npm run db:push
npm run seed
npm run dev
```

### Frontend Setup

```bash
# In a new terminal
cd frontend
npm install
cp .env.example .env.local
# Edit .env.local with backend URL
npm run dev
```

### Access URLs

- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- API Docs: http://localhost:5000/api-docs

---

## Environment Variables

### Backend (`.env`)

```bash
NODE_ENV=development
PORT=5000
DATABASE_URL="postgresql://user:pass@host:5432/db"
JWT_SECRET="your-secret-key"  # Generate: openssl rand -hex 64
JWT_EXPIRES_IN="7d"
FRONTEND_URL="http://localhost:3000"
```

### Frontend (`.env.local`)

```bash
# Local Development: Direct to backend
NEXT_PUBLIC_API_URL="http://localhost:5000"

# Production: Via Nginx (no /api suffix - frontend adds it)
NEXT_PUBLIC_API_URL="http://EC2_IP"
```

---

## Database Commands

```bash
# Navigate to backend
cd backend

# Generate Drizzle migrations
npm run db:generate

# Push schema changes
npm run db:push

# Seed database with test data
npm run seed

# Open Drizzle Studio
npm run db:studio          # Local development
npm run db:studio:prod     # Production (via SSH tunnel)
```

---

## Development Workflow

### 1. Making Changes

- Backend: Edit files in `backend/src/`
- Frontend: Edit files in `frontend/src/`
- Database: Update `backend/src/db/schema.ts`

### 2. Testing Changes

```bash
# Backend (hot-reload enabled)
cd backend
npm run dev

# Frontend (hot-reload enabled)
cd frontend
npm run dev
```

### 3. Database Migrations

```bash
# After changing schema.ts
cd backend
npm run db:push        # Push schema changes to database
npm run db:generate    # Generate migration SQL files
```

### 4. Code Quality

```bash
# TypeScript type checking
npm run type-check

# Linting
npm run lint

# Format code
npm run format
```

---

## Common Tasks

### Adding a New API Endpoint

1. Create route in `backend/src/routes/`
2. Add middleware if needed
3. Update Swagger docs
4. Test with Postman or curl

### Adding a New Page

1. Create page in `frontend/src/app/`
2. Add route protection if needed
3. Style with Tailwind CSS

### Updating Database Schema

1. Edit `backend/src/db/schema.ts`
2. Run `npm run db:push`
3. Run `npm run db:generate`
4. Update seed script if needed

---

## Troubleshooting Development

### Database Connection Failed

```bash
# Check PostgreSQL is running
# Verify DATABASE_URL in backend/.env
# Test: psql -d your_database_url
```

### Port Already in Use

```bash
# Kill port 3000
npx kill-port 3000

# Kill port 5000
npx kill-port 5000
```

### Module Not Found

```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors

```bash
# Regenerate Drizzle types
cd backend
npm run db:generate
```

---

## Useful Development Tools

### VS Code Extensions

- ESLint
- Prettier
- Drizzle ORM
- Tailwind CSS IntelliSense

### Chrome Extensions

- React Developer Tools
- Redux DevTools (if using Redux)

### API Testing

- Postman
- Thunder Client (VS Code)
- curl commands
