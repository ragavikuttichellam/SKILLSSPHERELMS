# SkillSphere LMS — Senior Architect Audit Report
> Reviewed by: Senior MERN SaaS Architect  
> Date: June 2026  
> Codebase: SKILLSSPHERELMS-main

---

## Executive Summary

SkillSphere is a well-structured MERN LMS with solid bones — proper JWT refresh flow, helmet/mongo-sanitize/xss-clean middleware stack, role-based auth, Cloudinary, Razorpay, Socket.io, and good modular route separation. However the platform has **16 critical gaps** blocking production readiness and several architectural patterns that must be refactored before scaling.

**Overall Grade: 6.5/10 — Good foundation, needs production hardening.**

---

## 1. CRITICAL BUGS & ISSUES

### 🔴 CRITICAL — Must Fix Before Launch

| # | Location | Issue | Impact |
|---|----------|-------|--------|
| 1 | `server/src/routes/user.routes.js` | `sanitizeUser` function called but never defined in file | 500 crash on every `/me` request |
| 2 | `client/src/views/Login.jsx` | File is 3 lines — just imports, exports nothing usable | Login page completely broken |
| 3 | `client/src/views/ProfileSettings.jsx` | 3-line stub with no implementation | Profile page broken |
| 4 | `server/src/routes/course.routes.js` | No pagination on course list — will OOM with 1000+ courses | Performance bomb |
| 5 | `server/src/models/Course.js` | No `modules` layer — Course has flat `lessons[]` array, no module grouping | Course structure is too flat for production LMS |
| 6 | `client/src/services/api.js` | Refresh token loop: if refresh 401s, `_retry` never cleared → infinite loop | Auth loop crash |
| 7 | `server/src/routes/admin.routes.js` | Admin route uses `authenticate + authorize(ROLES.ADMIN)` but `sanitizeUser` called but undefined | Crash on admin user list |
| 8 | `server/src/services/ai.service.js` | No timeout on fetch calls to Gemini/OpenAI — hangs indefinitely | Request hangs |
| 9 | `client/src/store/slices/authSlice.js` | Duplicate `logoutUser` — defined both as async thunk and as slice reducer | Redux conflict |
| 10 | `server/src/routes/coding.routes.js` | Code sandbox runs user code with no memory/CPU limits beyond timeout | Security vulnerability |

### 🟡 HIGH — Fix This Sprint

| # | Location | Issue |
|---|----------|-------|
| 11 | `server/src/models/User.js` | `xp`, `level`, `streak`, `badges` fields referenced in Dashboard but **not in User schema** |
| 12 | `server/src/models/Enrollment.js` | Missing `progressPercent` calculation — stored but never auto-computed |
| 13 | `server/src/routes/auth.routes.js` | No email verification step on register — accounts unverified |
| 14 | `client/src/routes/router.jsx` | `instructor` role has no routes — instructor dashboard missing entirely |
| 15 | `server/src/routes/payment.routes.js` | Razorpay webhook has no signature verification — payment spoofable |
| 16 | `server/src/config/env.js` | `CLIENT_URLS` used (plural) but `.env.example` shows `CLIENT_URL` singular |

---

## 2. MISSING MODULES (Not Implemented)

| Module | Status | Priority |
|--------|--------|----------|
| Resume Builder UI | Stub exists in FeaturePages, no real builder | P1 |
| Mock Interview System | Not started | P1 |
| Gamification (XP/badges/streaks) | Schema missing, no logic | P1 |
| Instructor Dashboard | No routes, no UI | P1 |
| Email Verification | Auth exists, verification missing | P1 |
| Certificate PDF Generation | Route exists, no PDF engine | P2 |
| Course Quiz Engine (frontend) | Backend quizzes model exists, no quiz UI | P2 |
| Assignment Upload System | Model exists, no real upload flow | P2 |
| Dark Mode Toggle | `settings.darkMode` in schema, not wired to UI | P2 |
| Video Player with Progress | VideoLearning page exists, progress not saved | P2 |
| Leaderboard | Not implemented | P3 |
| Mentorship Rooms | Not implemented | P3 |
| Push Notifications | Notification model exists, no real delivery | P3 |

---

## 3. SECURITY AUDIT

### Passed ✅
- Helmet.js security headers
- express-mongo-sanitize (NoSQL injection)
- xss-clean (XSS)
- hpp (HTTP Parameter Pollution)
- JWT access+refresh token rotation
- bcrypt password hashing (rounds: 12)
- express-validator input validation on auth routes
- CORS with whitelist
- Rate limiting (300 req / 15 min)
- httpOnly cookies for refresh tokens

### Failed ❌

```
1. Razorpay webhook: No `X-Razorpay-Signature` HMAC verification
   Fix: crypto.createHmac('sha256', secret).update(body).digest('hex')

2. File upload: No MIME type validation on Cloudinary uploads
   Fix: Accept only image/*, video/*, application/pdf

3. Admin routes: sanitizeUser undefined — data leak risk when it crashes
   Fix: Define and export sanitizeUser properly

4. Code sandbox: No CPU/memory quotas on vm2 execution
   Fix: Add --max-old-space-size and execution time caps

5. Rate limiting: Single global limiter, no per-route limits
   Fix: Stricter limits on /auth/login (5/min), /ai/ (20/min)

6. JWT: Access token stored in localStorage — XSS accessible
   Recommendation: Move to memory + httpOnly cookie or use BFF pattern

7. Password reset: Token stored as hash, but no rate limit on /forgot-password
   Fix: 3 requests per hour per email
```

---

## 4. ARCHITECTURE IMPROVEMENTS

### Folder Structure (Current vs Recommended)

**Current (client/src):**
```
views/          ← Everything in one giant folder
services/
store/slices/
components/     ← Only 3 files
```

**Recommended:**
```
src/
├── components/
│   ├── ui/           ← Button, Input, Modal, Badge, Spinner
│   ├── layout/       ← Navbar, Sidebar, PageShell, Footer
│   ├── course/       ← CourseCard, LessonList, VideoPlayer, QuizEngine
│   ├── dashboard/    ← MetricCard, ProgressRing, ActivityFeed
│   └── common/       ← ProtectedRoute, ErrorBoundary, LazyLoad
├── pages/
│   ├── landing/      ← Landing.jsx (split into sections)
│   ├── auth/         ← Login, Register, ForgotPassword
│   ├── dashboard/    ← StudentDashboard, AdminDashboard, InstructorDashboard
│   ├── course/       ← CourseList, CourseDetail, VideoLearning, Quiz
│   ├── jobs/
│   ├── ai/
│   ├── profile/
│   └── admin/
├── hooks/            ← useAuth, useCourse, useDebounce, useInfiniteScroll
├── services/         ← api.js, socket.js
├── store/
│   ├── slices/       ← authSlice, courseSlice, uiSlice, notificationSlice
│   └── store.js
└── utils/            ← formatters, validators, cn (classnames)
```

**Recommended server structure:**
```
server/src/
├── config/           ← db.js, env.js, cloudinary.js, razorpay.js
├── constants/        ← roles.js, events.js, limits.js
├── middleware/       ← auth, error, rateLimit, upload, validate
├── models/           ← All Mongoose models
├── routes/           ← Route files (thin — delegate to controllers)
├── controllers/      ← Business logic (currently inline in routes)
├── services/         ← ai.service, email.service, payment.service, certificate.service
├── sockets/          ← Socket.io handlers
├── utils/            ← tokens, safeRegex, pagination, apiResponse
└── jobs/             ← Cron jobs (streak reset, notification dispatch)
```

---

## 5. DATABASE QUERY OPTIMIZATIONS

```javascript
// MISSING INDEXES — add to models:

// Course.js
courseSchema.index({ slug: 1 });           // already unique ✅
courseSchema.index({ category: 1, level: 1, published: 1 }); // filter combo
courseSchema.index({ title: 'text', description: 'text' }); // full-text search

// User.js
userSchema.index({ email: 1 });            // already unique ✅
userSchema.index({ referralCode: 1 });     // already sparse ✅

// Enrollment.js — CRITICAL MISSING
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ student: 1, lastViewedAt: -1 });

// ForumThread.js
forumSchema.index({ category: 1, createdAt: -1 });
forumSchema.index({ title: 'text', content: 'text' });

// Job.js
jobSchema.index({ category: 1, type: 1, published: 1 });
```

---

## 6. PERFORMANCE ISSUES

1. **Course list API** returns all lessons inside each course — sends thousands of subdocs unnecessarily.  
   Fix: Add `.select('-lessons -quizzes')` to list endpoint, populate on detail only.

2. **Dashboard loads 4 parallel API calls** — good pattern, but no caching.  
   Fix: React Query or SWR for stale-while-revalidate.

3. **No pagination anywhere** on admin user/course lists.  
   Fix: Cursor-based pagination with `skip/limit` + total count.

4. **Socket.io** in `sockets/index.js` has no room management — broadcasts to all connected users.  
   Fix: Namespace by `userId` and `courseId`.

---

## 7. UI/UX GAPS

| Page | Issue |
|------|-------|
| Landing | Missing: Testimonials, FAQ, proper footer, mobile nav hamburger |
| Auth | No loading state on form submit, error UX is raw text |
| Dashboard | XP/badges referenced but always show 0 (schema missing) |
| VideoLearning | No actual video player — just `<video>` tag, no progress save |
| Courses | No skeleton loading, no pagination/infinite scroll |
| Jobs | Filter UI broken — no real filter state management |
| Chat | Socket reconnect not handled |
| Forum | No rich text editor for posts |
| Admin | Charts missing — Admin.jsx references analytics but shows raw numbers |

---

## 8. IMPLEMENTATION PLAN (Sprint-by-Sprint)

### Sprint 1 — Stabilize (Week 1-2)
- [ ] Fix `sanitizeUser` undefined crash
- [ ] Fix Login.jsx stub
- [ ] Fix ProfileSettings.jsx stub  
- [ ] Fix authSlice duplicate logoutUser
- [ ] Fix Razorpay webhook signature
- [ ] Add missing User schema fields (xp, level, streak, badges)
- [ ] Add Course indexes + Enrollment indexes
- [ ] Add AI service timeout (10s)
- [ ] Fix refresh token loop in api.js

### Sprint 2 — Core Features (Week 3-4)
- [ ] Add Course → Module → Lesson hierarchy
- [ ] Build Video Player with progress save
- [ ] Build Quiz Engine UI
- [ ] Build Instructor Dashboard
- [ ] Add email verification
- [ ] Add per-route rate limits
- [ ] Certificate PDF generation (puppeteer)

### Sprint 3 — New Features (Week 5-6)
- [ ] Resume Builder (multi-template)
- [ ] Mock Interview System
- [ ] Gamification (XP, badges, streaks, leaderboard)
- [ ] Dark mode wiring
- [ ] Push notification delivery

### Sprint 4 — Production Polish (Week 7-8)
- [ ] Landing page premium redesign
- [ ] Mobile responsive audit
- [ ] React Query integration
- [ ] Deployment: Docker Compose + nginx reverse proxy
- [ ] CI/CD pipeline (already started in .github/workflows)
- [ ] Load testing, security pen test

---

## 9. FILES DELIVERED IN THIS UPGRADE

The following production-ready files are included:

1. `server/src/models/User.js` — Fixed with XP/level/streak/badges
2. `server/src/models/Course.js` — Module hierarchy + indexes
3. `server/src/models/Enrollment.js` — Progress tracking fixed
4. `server/src/middleware/auth.middleware.js` — Improved with token rotation
5. `server/src/utils/apiResponse.js` — Standardized response helper
6. `server/src/utils/sanitize.js` — sanitizeUser + sanitizeJob helpers
7. `server/src/routes/auth.routes.js` — Email verify + rate limits
8. `server/src/routes/user.routes.js` — Fixed with sanitizeUser import
9. `server/src/services/ai.service.js` — Timeout + fallback + quota handling
10. `server/src/services/certificate.service.js` — PDF generation
11. `client/src/services/api.js` — Fixed refresh loop
12. `client/src/store/slices/authSlice.js` — Fixed duplicate logoutUser
13. `client/src/pages/landing/Landing.jsx` — Premium redesign
14. `client/src/pages/auth/AuthPages.jsx` — Improved auth forms
15. `client/src/pages/dashboard/StudentDashboard.jsx` — Full dashboard
16. `client/src/pages/course/VideoLearning.jsx` — Video player + progress
17. `client/src/pages/course/QuizEngine.jsx` — Quiz UI
18. `client/src/components/ui/` — Button, Input, Modal, Badge, Spinner
19. `client/src/hooks/useAuth.js` — Auth hook
20. `client/src/hooks/useCourse.js` — Course data hook