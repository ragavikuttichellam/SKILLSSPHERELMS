# SkillSphere API

Base URL: `/api`

## Auth
- `POST /auth/register` creates a student account and returns an access token.
- `POST /auth/login` returns an access token and secure refresh cookie.
- `POST /auth/refresh` rotates access using the refresh cookie.
- `POST /auth/logout` revokes the active refresh token.
- `POST /auth/forgot-password`, `/reset-password`, `/verify-email` are provider-ready flows.

## Learning
- `GET /courses` lists published courses with filtering support.
- `POST /courses` creates trainer/admin courses.
- `POST /courses/:id/enroll` enrolls students.
- `PATCH /courses/:id/progress` validates lesson IDs and computes progress server-side.
- `POST /certificates` issues certificates after completion.

## Career
- `GET /jobs` lists approved jobs.
- `POST /jobs` lets recruiters/admins post jobs.
- `POST /jobs/:id/apply` lets students apply.
- `GET /jobs/:id/applicants` is recruiter/admin protected.
- `GET /users/me/applications` returns a student's application pipeline.

## AI
- `POST /ai/chat`
- `POST /ai/resume/analyze`
- `POST /ai/interview/questions`
- `POST /ai/career-roadmap`
- `POST /ai/course-recommendations`
- `POST /ai/skill-gap`

## Billing
- `POST /payments/orders` creates Razorpay course orders.
- `POST /payments/verify` verifies Razorpay signatures.
- `POST /payments/subscriptions` stores subscription plan state.
- `GET /payments/history` lists payment history.
- `GET /payments/:id/invoice` returns invoice metadata.

## Uploads
- `POST /uploads/cloudinary/signature` returns a signed upload payload for Cloudinary direct uploads.
