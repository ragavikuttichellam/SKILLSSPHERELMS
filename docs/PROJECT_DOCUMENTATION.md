# SkillSphere Capstone Project Documentation

## 1. Project Summary
SkillSphere is an AI-powered learning management and job portal platform built as a full-stack capstone project. It unites student learning, trainer course creation, recruiter hiring workflows, admin management, realtime communication, payments, and AI guidance.

## 2. Objectives
- Centralize learning and job opportunity workflows
- Empower students with AI-driven assistance
- Provide a real-world portfolio project experience
- Demonstrate industry-standard architecture, security, testing, and deployment

## 3. Core Modules
### Authentication
- Email/password signup and login
- JWT-based access tokens and refresh flow
- Google OAuth login
- Role-based authorization for Student, Trainer, Recruiter, Admin
- Password hashing with bcrypt and protected routes

### Course Management
- Create, edit, delete courses
- Upload thumbnails, videos, PDF resources
- Category-based course organization
- Student enrollment and progress tracking
- Quiz creation and auto-scoring

### Learning Dashboard
- Continue watching lessons
- Track recently viewed content
- Save courses and download certificates
- View progress stats and completed modules

### Assessment & Assignments
- Upload assignment files (PDF, ZIP)
- GitHub repository submission support
- Trainer feedback and grading
- Student assignment history and status

### AI Assistant
- Doubt solver and tutoring assistant
- Resume reviewer with suggestions
- Interview question generator
- Career guidance and coding assistance

### Job & Internship Portal
- Company/recruiter registration
- Job and internship posting
- Candidate application tracking
- One-click application workflow
- Resume upload and shortlist pipeline

### Project Showcase
- Student project portfolio uploads
- Links to GitHub repos and live demos
- Screenshot gallery and featured projects

### Realtime Chat System
- Student ↔ Trainer communication
- Online status and typing indicators
- Notifications for new messages

### Analytics & Admin
- Revenue and enrollment analytics
- Most popular courses and job stats
- Admin user, course, and job management
- Activity logs and audit tracking

### Payments
- Razorpay / Stripe integration for premium access
- Order creation and verification flow
- Payment history and secure transaction records

## 4. System Architecture
SkillSphere follows this flow:
- React frontend on Vite
- Express backend API
- JWT auth + middleware
- MongoDB persistence
- Socket.IO realtime transport
- External services for AI, payments, and uploads

Existing architecture docs: `docs/SYSTEM_ARCHITECTURE.md`

## 5. Folder Structure
```
client/
  src/
    App.jsx
    main.jsx
    routes/router.jsx
    services/api.js
    store/
      store.js
      slices/
        authSlice.js
        uiSlice.js
    views/
      Admin.jsx
      Dashboard.jsx
      Courses.jsx
      Jobs.jsx
      Login.jsx

server/
  src/
    app.js
    server.js
    config/
      db.js
      env.js
    constants/
      roles.js
    middleware/
      auth.middleware.js
      error.middleware.js
    models/
      User.js
      Course.js
      Job.js
      Application.js
      Payment.js
      Assignment.js
      Enrollment.js
      Project.js
      ActivityLog.js
    routes/
      auth.routes.js
      course.routes.js
      job.routes.js
      payment.routes.js
      admin.routes.js
      ai.routes.js
    services/
      ai.service.js
      payment.service.js
    sockets/
      index.js
    utils/
      tokens.js

docs/
  SYSTEM_ARCHITECTURE.md
  PROJECT_DOCUMENTATION.md
```

## 6. API Overview
The backend exposes REST endpoints for:
- Authentication: register, login, refresh, logout
- Courses: browse, create, enroll, progress
- Jobs: search, post, apply, review
- AI: chat, resume analysis, interview questions
- Payments: order creation, verification
- Admin: analytics, user/job moderation, activity logs

## 7. Deployment
### Frontend
- Host on Vercel
- Build command: `npm run build`
- Output directory: `dist`
- Env: `VITE_API_URL`, `VITE_SOCKET_URL`

### Backend
- Host on Render or a Node-capable provider
- Start command: `npm start`
- Env: `MONGO_URI`, JWT secret, `CLIENT_URL`, payment/AI keys

### Database
- Use MongoDB Atlas
- Add secure credentials and allow required IPs

### Docker
- `docker-compose.yml` supports local service orchestration and development

## 8. Testing Strategy
### Backend
- Jest + Supertest for API route tests
- Validate auth flows, course creation, job applications, payment verification

### Frontend
- React Testing Library for UI and component tests
- Validate authentication, protected routing, dashboards, and forms

### CI/CD
- GitHub Actions should run install, test, lint, and build steps
- Optional deploy pipelines for frontend and backend

## 9. Security Checklist
- JWT authentication and refresh tokens
- bcrypt password hashing
- CORS and helmet protection
- Environment variables for secrets
- Input validation and sanitization
- Rate limiting for critical endpoints

## 10. Project Submission Guide
To complete the capstone submission, include:
- Full source code for `client/` and `server/`
- Root `README.md` with installation and architecture
- Live deployment URLs for frontend and backend
- PPT presentation covering features, architecture, and demo
- ER diagram and API documentation
- Testing report with test cases and results
- CI/CD workflow screenshots and logs
- Demo video showcasing the platform

## 11. Bonus Features
Optional enhancements:
- Dark Mode
- Video calling
- AI mock interviews
- Resume parsing
- Docker deployment
- Kubernetes basics
- Automated certificate generation
- Multi-language UI support

## 12. Contact
This repository is a capstone-level project designed to help learners demonstrate end-to-end full stack and AI-enabled software development skills.