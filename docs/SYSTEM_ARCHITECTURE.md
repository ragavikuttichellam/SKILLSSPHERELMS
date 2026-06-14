# SkillSphere System Architecture

## 1. Complete System Architecture

SkillSphere is a MERN SaaS platform with a Vite React client, Express API, MongoDB Atlas persistence, Socket.IO realtime transport, Cloudinary asset storage, Razorpay payments, and an AI gateway for learning, career, resume, interview, and coding assistance.

```mermaid
flowchart LR
  U[Users: Student Trainer Recruiter Admin] --> V[Vercel React App]
  V --> API[Render Express API]
  V --> SIO[Socket.IO Realtime]
  API --> MDB[(MongoDB Atlas)]
  API --> CLD[Cloudinary]
  API --> RZP[Razorpay]
  API --> AI[AI Provider Gateway]
  API --> MAIL[Email/Notification Provider]
  SIO --> API
```

## 2. Detailed Database Schema

- `User`: identity, role, Google OAuth id, password hash, refresh token ids, company profile, resume metadata, enrolled courses, saved jobs.
- `Course`: title, slug, category, level, trainer, pricing, lessons, PDFs, video URLs, quizzes, ratings, publish state.
- `Enrollment`: student-course join, completed lessons, progress percent, quiz attempts, certificate URL.
- `Assignment`: course, student, PDF/ZIP/GitHub submissions, trainer feedback, score, status.
- `Job`: recruiter, company, role, job/internship type, location, skills, salary, status.
- `Application`: job, student, resume, cover letter, pipeline status.
- `Payment`: Razorpay order/payment ids, user, course, amount, status, invoice URL.
- `Project`: student portfolio showcase with images, GitHub, live demo, featured state.
- `ActivityLog`: admin audit trail for actor, action, entity, metadata.

## 3. ER Diagram

```mermaid
erDiagram
  USER ||--o{ COURSE : creates
  USER ||--o{ ENROLLMENT : enrolls
  COURSE ||--o{ ENROLLMENT : has
  USER ||--o{ ASSIGNMENT : submits
  COURSE ||--o{ ASSIGNMENT : includes
  USER ||--o{ JOB : posts
  JOB ||--o{ APPLICATION : receives
  USER ||--o{ APPLICATION : sends
  USER ||--o{ PAYMENT : pays
  COURSE ||--o{ PAYMENT : monetizes
  USER ||--o{ PROJECT : showcases
  USER ||--o{ ACTIVITY_LOG : performs
```

## 4. Complete Folder Structure

```text
SkillSphereLMS/
  client/                  React + Vite + Tailwind + Redux
    src/routes             React Router route definitions
    src/services           Axios API clients
    src/store              Redux Toolkit store and slices
    src/views              App views and role dashboards
  server/                  Node + Express + MongoDB API
    src/config             Env and DB setup
    src/constants          Roles and shared constants
    src/middleware         Auth, RBAC, errors
    src/models             Mongoose schemas
    src/routes             REST API modules
    src/services           AI, payments, cloud adapters
    src/sockets            Socket.IO events
    src/tests              Jest + Supertest tests
  docs/                    Architecture, API, deployment, testing
  docker-compose.yml
  .github/workflows/ci.yml
```

## 5. API Documentation

Base URL: `/api`

| Method | Endpoint | Roles | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Register student/trainer/recruiter/admin seed user |
| POST | `/auth/login` | Public | Login, issue access token and refresh cookie |
| POST | `/auth/refresh` | Public cookie | Rotate/refresh access token |
| POST | `/auth/logout` | Authenticated | Clear refresh cookie |
| GET | `/courses` | Public | Browse published courses |
| POST | `/courses` | Trainer/Admin | Create course with lessons/quizzes |
| POST | `/courses/:id/enroll` | Student | Enroll in course |
| PATCH | `/courses/:id/progress` | Student | Track lesson completion |
| GET | `/jobs` | Public | Search approved jobs/internships |
| POST | `/jobs` | Recruiter/Admin | Post job for moderation |
| POST | `/jobs/:id/apply` | Student | One-click apply |
| GET | `/jobs/:id/applicants` | Recruiter/Admin | View applicants |
| POST | `/ai/chat` | Authenticated | Chatbot, doubt solver, coding assistant |
| POST | `/ai/resume/analyze` | Authenticated | Resume score and feedback |
| POST | `/ai/interview/questions` | Authenticated | Interview question generator |
| POST | `/payments/orders` | Authenticated | Create Razorpay order |
| POST | `/payments/verify` | Authenticated | Verify Razorpay signature |
| GET | `/admin/analytics` | Admin | Dashboard metrics |
| GET | `/admin/users` | Admin | User management |
| PATCH | `/admin/jobs/:id/moderate` | Admin | Approve/reject jobs |
| GET | `/admin/activity-logs` | Admin | Audit logs |

## 6. Authentication Flow

1. User registers or logs in with email/password or Google OAuth.
2. Server validates credentials with bcrypt or OAuth profile.
3. Server returns short-lived JWT access token and sets an HTTP-only refresh token cookie.
4. Client sends `Authorization: Bearer <token>` on protected requests.
5. API middleware verifies access token and loads user.
6. RBAC middleware checks role membership.
7. On expiry, client calls `/auth/refresh`; server validates stored refresh token id and issues a new access token.
8. Logout clears the cookie; production should also revoke the token id.

## 7. Admin Dashboard Design

The admin dashboard prioritizes operational scanning:

- Top metrics: users, enrollments, course revenue, job approvals, AI usage.
- Queues: pending jobs, flagged courses, payment disputes, support issues.
- Tables: users, courses, jobs, payments, logs with filters and exports.
- Controls: role update, suspend user, approve job, feature project, refund payment.
- Charts: revenue, completion rate, quiz performance, recruiter conversion.

## 8. UI Wireframes

```text
Desktop Shell
+ Sidebar -----------+ Header: search, alerts, dark mode
| Dashboard          |
| Courses            | Metrics row
| Jobs               | Main workflow panels
| Admin              | Tables and moderation queues
+--------------------+

Student Dashboard
[Continue Learning] [AI Doubt Solver]
[Progress] [Assignments] [Saved Jobs] [Certificates]

Trainer Studio
[Course Builder] [Lessons] [Quizzes] [Assignments Review] [Analytics]

Recruiter Board
[Post Job] [Applicants Pipeline] [Shortlist] [Resume Downloads]
```

## 9. Development Roadmap

Phase 1: Foundation
- Monorepo, Vite client, Express API, MongoDB Atlas, auth, RBAC, Docker, CI.

Phase 2: LMS Core
- Course builder, lessons, enrollment, progress, quizzes, assignments, certificates.

Phase 3: Job Portal
- Recruiter onboarding, jobs, applications, saved jobs, resume management, shortlist pipeline.

Phase 4: AI Suite
- Chatbot, doubt solver, resume scoring, coding assistant, interview generator, roadmap generator.

Phase 5: Commerce and Ops
- Razorpay, invoices, revenue dashboards, admin moderation, audit logs.

Phase 6: Production Hardening
- Observability, queues, CDN, backups, load testing, SLOs, security review.

## 10. Production Ready Source Code Structure

The current repo includes runnable source skeletons. Production completion should add:

- Feature-specific controllers instead of route-inline logic.
- Request DTO validation with Zod schemas per endpoint.
- OpenAPI generation.
- Background jobs for email, certificates, video processing, AI report generation.
- Object storage lifecycle rules and signed upload URLs.

## 11. Docker Setup

```bash
docker compose up --build
```

Services:
- `client`: Vite build served by Nginx on `5173`.
- `server`: Express API on `5000`.
- `mongo`: local MongoDB for development.

## 12. GitHub Actions Workflow

CI is defined in `.github/workflows/ci.yml`:
- Install dependencies.
- Run lint.
- Run server/client tests.
- Build frontend.
- Start Mongo service for integration tests.

## 13. Deployment Guide

Frontend to Vercel:
- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`
- Env: `VITE_API_URL=https://your-render-api/api`, `VITE_SOCKET_URL=https://your-render-api`

Backend to Render:
- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Env: `MONGO_URI`, JWT secrets, `CLIENT_URL`, Razorpay, Cloudinary, AI keys.

MongoDB Atlas:
- Create cluster.
- Add Render outbound IP or `0.0.0.0/0` for early staging only.
- Create least-privilege app user.
- Enable backups.

## 14. Testing Plan

- Unit: token utilities, validation schemas, AI prompt builders.
- API: auth, RBAC, course enrollment, job apply, payment verification with Supertest.
- Frontend: route rendering, Redux slices, login, dark mode, role dashboards with React Testing Library.
- E2E: Playwright flows for student enrollment, trainer course publishing, recruiter applicant review, admin moderation.
- Security: rate limit checks, JWT expiry, CORS, XSS payloads, NoSQL injection payloads.
- Load: k6 scenarios for course browse, video metadata, quiz submit, job search.

## 15. Scalability Improvements

- Move video streaming to HLS through Cloudinary or a dedicated video CDN.
- Add Redis for sessions, rate-limit counters, queues, and Socket.IO adapter.
- Use BullMQ for emails, certificates, invoices, AI jobs, and resume parsing.
- Add Elasticsearch or Atlas Search for courses/jobs.
- Split AI gateway into a separate worker service with usage metering.
- Add read replicas, compound indexes, and pagination on all list endpoints.
- Add OpenTelemetry traces, structured logs, and error reporting.
- Add tenant-aware billing and organization boundaries if selling to institutions.
