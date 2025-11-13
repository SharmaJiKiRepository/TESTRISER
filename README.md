# Testriser - NEET Exam Portal

[![Deploy Status](https://img.shields.io/badge/deployment-active-success)](https://github.com/himanshu077/testriser)
[![Last Updated](https://img.shields.io/badge/updated-2025--01--13-blue)]()

**Complete NEET Exam Preparation Platform with Mock Tests and Practice Questions**

Rise Above with Smart NEET Preparation

---

## Overview

Testriser is a comprehensive NEET (National Eligibility cum Entrance Test) exam preparation platform that provides students with:

- **Year-wise NEET Papers**: Access to previous years' NEET question papers
- **Subject-wise Practice**: Practice questions organized by Physics, Chemistry, and Biology
- **Topic-wise Practice**: Target specific topics for focused preparation
- **Mock Tests**: Full-length and subject-wise mock tests
- **Performance Analytics**: Track progress and identify weak areas
- **Detailed Solutions**: Comprehensive explanations for all questions

---

## Features

### For Students

- 📝 Take year-wise NEET papers (2015-2024)
- 🎯 Practice questions topic-wise and subject-wise
- ⏱️ Timed mock tests with auto-save functionality
- 📊 Performance analytics and progress tracking
- ✅ Detailed solutions with explanations and images
- 📈 Percentile and rank calculation
- 🔄 Review marked questions
- 📱 Responsive design for mobile access

### For Administrators

- 📄 Create and manage NEET papers
- ❓ Add questions with images and explanations
- 🧪 Create mock tests (full/subject/chapter-wise)
- 📋 Bulk question upload support
- 📊 View student analytics and performance
- 💬 Manage contact form submissions
- 🔐 User management (students and admins)

---

## Technology Stack

### Backend

- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Authentication**: JWT with role-based access (Admin, Student)
- **API Documentation**: Swagger/OpenAPI
- **Validation**: Zod schemas

### Frontend

- **Framework**: Next.js 15 with React 19
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **State Management**: Redux Toolkit
- **Data Fetching**: TanStack React Query
- **Forms**: React Hook Form with Zod validation

### Infrastructure

- **Hosting**: AWS EC2 (Ubuntu 24.04)
- **Process Manager**: PM2
- **Web Server**: Nginx (reverse proxy)
- **CI/CD**: GitHub Actions
- **Monitoring**: AWS CloudWatch (optional)

---

## Quick Start

### Prerequisites

- Node.js 20.9.0
- PostgreSQL 15
- npm or yarn

### Local Development

```bash
# 1. Clone the repository
git clone <repository-url>
cd test-riser

# 2. Install dependencies
npm run install:all

# 3. Set up backend environment variables
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET

# 4. Set up database
npm run db:push    # Push schema to database
npm run seed       # Seed demo data

# 5. Set up frontend environment variables
cd ../frontend
cp .env.example .env.local
# Edit .env.local with backend URL

# 6. Run development servers
cd ..
npm run dev

# Or run separately:
npm run dev:backend   # Backend on port 5000
npm run dev:frontend  # Frontend on port 3000
```

### Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: http://localhost:5000/api-docs

### Default Credentials

After running the seed script:

**Admin Account:**

- Email: `admin@testriser.com`
- Password: `admin123`

**Student Account:**

- Email: `student@testriser.com`
- Password: `student123`

**⚠️ Change these passwords in production!**

---

## Database Schema

### Core Tables

- **users** - Admin and student accounts with authentication
- **papers** - Year-wise NEET exam papers (2015-2024)
- **questions** - Question bank with options, answers, and explanations
- **mock_tests** - Mock test configurations
- **mock_test_questions** - Questions assigned to specific mock tests
- **student_exams** - Student exam attempts with scores and analytics
- **student_answers** - Individual answer records with time tracking
- **question_practice** - Questionwise practice tracking and statistics
- **contact_messages** - Contact form submissions from website

### NEET Exam Configuration

- **Total Questions**: 180 (45 per subject)
- **Total Marks**: 720
- **Duration**: 180 minutes (3 hours)
- **Marking Scheme**: +4 for correct, -1 for incorrect
- **Subjects**: Physics (45Q), Chemistry (45Q), Biology (90Q)

---

## API Endpoints

### Authentication

- `POST /api/auth/sign-in` - Login (admin/student)
- `POST /api/auth/sign-up` - Register new user (admin only)
- `GET /api/auth/session` - Get current session
- `POST /api/auth/sign-out` - Logout

### Admin Routes (require admin role)

**Papers:**

- `GET /api/admin/papers` - Get all papers
- `POST /api/admin/papers` - Create paper
- `PUT /api/admin/papers/:id` - Update paper
- `DELETE /api/admin/papers/:id` - Delete paper
- `POST /api/admin/papers/:id/publish` - Publish paper

**Questions:**

- `GET /api/admin/questions` - Get all questions
- `POST /api/admin/questions` - Create question
- `POST /api/admin/questions/bulk` - Bulk create questions
- `PUT /api/admin/questions/:id` - Update question
- `DELETE /api/admin/questions/:id` - Delete question

**Mock Tests:**

- `GET /api/admin/mock-tests` - Get all mock tests
- `POST /api/admin/mock-tests` - Create mock test
- `POST /api/admin/mock-tests/:id/questions` - Add questions to mock test
- `POST /api/admin/mock-tests/:id/publish` - Publish mock test

**Contact Messages:**

- `GET /api/admin/contact-messages` - View all messages
- `PUT /api/admin/contact-messages/:id/read` - Mark as read
- `DELETE /api/admin/contact-messages/:id` - Delete message

### Student Routes (require student role)

- `POST /api/student/exams/start` - Start exam (paper or mock test)
- `POST /api/student/exams/:id/answer` - Submit answer
- `POST /api/student/exams/:id/submit` - Submit/finish exam
- `GET /api/student/exams/history` - View exam history
- `GET /api/student/exams/:id/result` - View exam result

### Exam Routes (authenticated)

- `GET /api/exam/papers` - Get all published papers
- `GET /api/exam/papers/:id` - Get paper with questions
- `GET /api/exam/mock-tests` - Get all published mock tests
- `GET /api/exam/mock-tests/:id` - Get mock test with questions

### Practice Routes (authenticated)

- `GET /api/practice/questions` - Get practice questions (filtered by subject/topic)
- `POST /api/practice/answer` - Submit practice answer
- `GET /api/practice/history` - View practice history
- `GET /api/practice/stats` - View practice statistics

### Public Routes

- `POST /api/contact` - Submit contact form
- `GET /health` - Health check endpoint

---

## Project Structure

```
testriser/
├── backend/                      # Express.js API Server
│   ├── src/
│   │   ├── config/               # Configuration files
│   │   │   ├── constants.ts      # NEET exam constants
│   │   │   ├── branding.ts       # Testriser branding
│   │   │   ├── database.ts       # Database connection
│   │   │   └── swagger.ts        # API documentation
│   │   ├── controllers/          # Route controllers
│   │   │   ├── authController.ts
│   │   │   ├── papersController.ts
│   │   │   ├── questionsController.ts
│   │   │   ├── mockTestsController.ts
│   │   │   ├── studentExamsController.ts
│   │   │   ├── practiceController.ts
│   │   │   └── contactController.ts
│   │   ├── middleware/           # Authentication middleware
│   │   ├── models/               # Drizzle ORM schema
│   │   │   └── schema.ts         # Complete database schema
│   │   ├── routes/               # API routes
│   │   │   ├── authRoutes.ts
│   │   │   ├── adminRoutes.ts
│   │   │   ├── studentRoutes.ts
│   │   │   ├── examRoutes.ts
│   │   │   ├── practiceRoutes.ts
│   │   │   └── contactRoutes.ts
│   │   └── server.ts             # Application entry point
│   └── package.json
│
├── frontend/                     # Next.js Application
│   ├── src/
│   │   ├── app/                  # Next.js App Router
│   │   │   ├── page.tsx          # Home page
│   │   │   ├── admin/            # Admin dashboard pages
│   │   │   ├── student/          # Student dashboard pages
│   │   │   ├── exam/             # Exam taking interface
│   │   │   ├── practice/         # Practice pages
│   │   │   ├── privacy/          # Privacy policy page
│   │   │   ├── terms/            # Terms and conditions
│   │   │   └── contact/          # Contact us page
│   │   ├── components/           # React components
│   │   ├── lib/                  # Client utilities
│   │   ├── store/                # Redux store
│   │   └── types/                # TypeScript types
│   └── package.json
│
├── .github/workflows/            # CI/CD Pipelines
│   ├── ci.yml                    # Quality checks
│   └── deploy.yml                # Automated deployment
│
├── scripts/                      # Deployment Scripts
│   ├── deploy.sh                 # Main deployment
│   ├── rollback.sh               # Rollback mechanism
│   ├── setup-server.sh           # Initial server setup
│   └── setup-postgres.sh         # Database setup
│
├── config/                       # Infrastructure Config
│   ├── nginx/                    # Nginx configuration
│   └── cloudwatch/               # CloudWatch logging
│
├── docs/                         # Documentation
├── ecosystem.config.js           # PM2 process manager
├── package.json                  # Root package scripts
└── README.md                     # This file
```

---

## Deployment

### Production Deployment (AWS EC2)

**🚀 Automatic Deployment (Recommended):**

1. **Set up GitHub Secrets** (one-time setup):

   ```
   DATABASE_URL          - PostgreSQL connection string
   JWT_SECRET            - JWT signing secret
   AWS_EC2_IP            - EC2 instance public IP
   AWS_EC2_USERNAME      - SSH username (ubuntu)
   AWS_EC2_PEM_KEY       - Complete SSH private key
   ```

2. **Push to main branch**:

   ```bash
   git push origin main
   ```

3. **Automatic deployment runs**:
   - CI checks pass
   - Backend and frontend build
   - Deploy to EC2
   - Health checks
   - Auto-rollback on failure

**⚡ Manual Deployment:**

```bash
# SSH to EC2
ssh -i key.pem ubuntu@your-ec2-ip

# Navigate to app directory
cd ~/apps/testriser

# Pull latest code
git pull origin main

# Deploy
./scripts/deploy.sh
```

**🔄 Rollback:**

```bash
./scripts/rollback.sh
```

---

## Development Workflow

### Adding a New Question

```bash
# Via API (POST /api/admin/questions)
curl -X POST http://localhost:5000/api/admin/questions \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{
    "subject": "physics",
    "topic": "Mechanics",
    "questionText": "A particle moves with...",
    "optionA": "10 m/s",
    "optionB": "20 m/s",
    "optionC": "30 m/s",
    "optionD": "40 m/s",
    "correctAnswer": "B",
    "explanation": "Using the formula...",
    "questionNumber": 1
  }'

# Or bulk upload via CSV/JSON
curl -X POST http://localhost:5000/api/admin/questions/bulk \
  -H "Authorization: Bearer <admin-token>" \
  -H "Content-Type: application/json" \
  -d '{"questions": [...]}'
```

### Creating a Mock Test

```bash
# 1. Create mock test
POST /api/admin/mock-tests

# 2. Add questions to mock test
POST /api/admin/mock-tests/:id/questions

# 3. Publish mock test
POST /api/admin/mock-tests/:id/publish
```

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

## Support

For issues or questions:

- **Email**: support@testriser.com
- **Documentation**: See `docs/` folder
- **GitHub Issues**: Create an issue for bugs/features

---

## License

MIT License - see LICENSE file for details

---

## Acknowledgments

Built with modern web technologies:

- Next.js 15 & React 19
- Express.js & TypeScript
- PostgreSQL & Drizzle ORM
- Tailwind CSS
- GitHub Actions
- AWS Infrastructure

---

**Testriser** - Rise Above with Smart NEET Preparation 🚀

Made with ❤️ for NEET aspirants
