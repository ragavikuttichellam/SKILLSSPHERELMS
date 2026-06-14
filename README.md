# SkillSphere LMS

SkillSphere is a complete full-stack capstone project for an AI-powered Learning Management and Job Portal platform.

## 🚀 Project Overview
SkillSphere brings together learning, job discovery, AI assistance, payments, and realtime communication in one enterprise-level platform.

Key capabilities:
- Student learning dashboard with courses, quizzes, assignments, and certificates
- Trainer course creation, lesson upload, assessment review, and analytics
- Recruiter job/internship posting, application tracking, resume downloads, and candidate shortlisting
- Admin management of users, content, jobs, analytics, and platform activity
- AI assistant for doubt solving, resume review, interview question generation, career guidance, and coding help
- Payment integration for premium content and verified access
- Realtime features via Socket.IO for chat and notifications

## 👥 User Roles
- **Student**: browse courses, watch lessons, apply for jobs, chat with AI, submit assignments, track progress
- **Trainer**: create courses, add videos/PDFs, build quizzes, review assignments, manage student progress
- **Recruiter / Company**: register company accounts, post jobs/internships, review applications, shortlist candidates
- **Admin**: manage users/courses/jobs, moderate content, view analytics, and audit platform activity

## 🧱 Tech Stack
- Frontend: React, Vite, Tailwind CSS
- State Management: Redux Toolkit
- Backend: Node.js, Express
- Database: MongoDB
- Authentication: JWT + Google OAuth
- Realtime: Socket.IO
- AI Integration: OpenAI-style gateway
- Payments: Razorpay / Stripe
- Image Upload: Cloudinary
- Deployment: Vercel (frontend), Render (backend)
- Testing: Jest, Supertest, React Testing Library
- Containerization: Docker

## 📁 Repository Structure
```
SkillSphereLMS/
  client/                  React + Vite frontend
  server/                  Express API backend
  docs/                    architecture and project documentation
  docker-compose.yml      local development compose setup
  package.json            monorepo scripts and workspace config
```

## ⚙️ Local Development
### Prerequisites
- Node.js 18+ / npm
- Docker (optional)
- MongoDB Atlas or local MongoDB
- Required environment variables in `server/.env` or `server/.env.example`

### Install
```bash
npm install
npm install --workspace client
npm install --workspace server
```

### Start development
```bash
npm run dev
```

### Build frontend
```bash
npm run build
```

### Run tests
```bash
npm test
```

## 📦 API & Architecture Documentation
The repository includes architecture documentation in `docs/SYSTEM_ARCHITECTURE.md`.

A complete capstone documentation file has been added at:
- `docs/PROJECT_DOCUMENTATION.md`

## 📌 Notes
- This project is organized as a monorepo using npm workspaces.
- Server environment variables are documented in `server/.env.example`.

## 🧪 Evaluation and Features
This project is built to showcase industry-level capabilities in:
- Authentication and role-based access control
- Course and LMS management
- Job portal integration
- AI-assisted learning features
- Secure payments and transaction verification
- Realtime chat and notifications
- CI/CD-ready repository structure
- Documentation and deployment readiness
