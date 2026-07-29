// client/src/routes/router.jsx
import { Suspense, lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { roleHomePath } from '../store/slices/authSlice';

// ── Layouts ───────────────────────────────────────────────────────────────────
import AppLayout from '../components/layout/AppLayout';

// ── Public pages ──────────────────────────────────────────────────────────────
const Landing = lazy(() => import('../views/Landing'));
const authPages = () => import('../views/AuthPages');
const Login = lazy(() => authPages().then((module) => ({ default: module.Login })));
const Register = lazy(() => authPages().then((module) => ({ default: module.Register })));
const ForgotPassword = lazy(() => authPages().then((module) => ({ default: module.ForgotPassword })));

// ── Dashboard ─────────────────────────────────────────────────────────────────
const StudentDashboard = lazy(() => import('../pages/dashboard/StudentDashboard'));

// ── Admin ─────────────────────────────────────────────────────────────────────
const Admin = lazy(() => import('../views/Admin'));

// ── Courses ───────────────────────────────────────────────────────────────────
const Courses = lazy(() => import('../views/Courses'));
const featurePages = () => import('../views/FeaturePages');
const CourseDetails = lazy(() => featurePages().then((module) => ({ default: module.CourseDetails })));
const VideoLearning = lazy(() => featurePages().then((module) => ({ default: module.VideoLearning })));

// ── Coding ────────────────────────────────────────────────────────────────────
const CodingArena = lazy(() => import('../pages/coding/CodingArena'));
const CodingProblem = lazy(() => import('../pages/coding/CodingProblem'));

// ── AI ────────────────────────────────────────────────────────────────────────
const AIAssistant = lazy(() => import('../views/AiAssistant'));

// ── Jobs ──────────────────────────────────────────────────────────────────────
const Jobs = lazy(() => import('../views/Jobs'));
const JobDetails = lazy(() => featurePages().then((module) => ({ default: module.JobDetails })));

// ── Forum ─────────────────────────────────────────────────────────────────────
const Forum = lazy(() => import('../views/Forum'));
const ForumThread = lazy(() => import('../views/ForumThread'));

// ── Chat ──────────────────────────────────────────────────────────────────────
const Chat = lazy(() => import('../views/Chat'));

// ── Resume / Interview ────────────────────────────────────────────────────────
const ResumeBuilder = lazy(() => featurePages().then((module) => ({ default: module.ResumeBuilder })));
const Certificates = lazy(() => featurePages().then((module) => ({ default: module.Certificates })));

// ── Profile ───────────────────────────────────────────────────────────────────
const Profile = lazy(() => featurePages().then((module) => ({ default: module.Profile })));

// ── Referral / Badges ─────────────────────────────────────────────────────────
const Referral = lazy(() => import('../views/Referrals'));
const Badges = lazy(() => import('../views/Badges'));

// ── Billing ───────────────────────────────────────────────────────────────────
const Billing = lazy(() => import('../views/Billing'));

function RouteLoader() {
  return (
    <div className="flex h-screen items-center justify-center bg-[#06070f]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
    </div>
  );
}

function LazyPage({ children }) {
  return <Suspense fallback={<RouteLoader />}>{children}</Suspense>;
}

// ── 404 ───────────────────────────────────────────────────────────────────────
// NotFound doesn't exist yet — inline a simple one so the app doesn't crash
function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#06070f] text-white">
      <h1 className="text-6xl font-black text-indigo-400">404</h1>
      <p className="mt-4 text-slate-400">Page not found</p>
      <a href="/dashboard" className="mt-6 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold hover:bg-indigo-600">
        Go to Dashboard
      </a>
    </div>
  );
}

// ── Route guards ──────────────────────────────────────────────────────────────

function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user, isInitializing } = useSelector((s) => s.auth);
  if (isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#06070f]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return (
    <div className="flex min-h-screen items-center justify-center bg-[#06070f] text-white">
      <div className="rounded-3xl border border-white/10 bg-[#0f172a] p-10 text-center shadow-2xl shadow-black/30">
        <h1 className="text-3xl font-bold">Access denied</h1>
        <p className="mt-3 text-sm text-slate-400">You do not have permission to view this page.</p>
      </div>
    </div>
  );
  return children;
}

function GuestRoute({ children }) {
  const { isAuthenticated, isInitializing, user } = useSelector((s) => s.auth);
  if (isInitializing) return null;
  if (isAuthenticated) return <Navigate to={roleHomePath(user)} replace />;
  return children;
}

// ── Router ────────────────────────────────────────────────────────────────────

export const appRoutes = [
  // ── Public ────────────────────────────────────────────────────────────────
  { path: '/', element: <LazyPage><Landing /></LazyPage> },
  {
    path: '/login',
    element: <GuestRoute><LazyPage><Login /></LazyPage></GuestRoute>,
  },
  {
    path: '/register',
    element: <GuestRoute><LazyPage><Register /></LazyPage></GuestRoute>,
  },
  {
    path: '/forgot-password',
    element: <LazyPage><ForgotPassword /></LazyPage>,
  },

  // ── Protected — App shell ─────────────────────────────────────────────────
  {
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { path: '/dashboard',                    element: <LazyPage><StudentDashboard /></LazyPage> },
      {
        path: '/trainer',
        element: (
          <ProtectedRoute roles={['trainer', 'admin']}>
            <LazyPage><Courses /></LazyPage>
          </ProtectedRoute>
        )
      },
      {
        path: '/recruiter',
        element: (
          <ProtectedRoute roles={['recruiter', 'admin']}>
            <LazyPage><Jobs /></LazyPage>
          </ProtectedRoute>
        )
      },

      // Courses
      { path: '/courses',                      element: <LazyPage><Courses /></LazyPage> },
      { path: '/courses/:slug',                element: <LazyPage><CourseDetails /></LazyPage> },
      { path: '/learn/:courseId/:lessonId',    element: <LazyPage><VideoLearning /></LazyPage> },

      // Coding
      { path: '/coding',                       element: <LazyPage><CodingArena /></LazyPage> },
      { path: '/coding/:id',                   element: <LazyPage><CodingProblem /></LazyPage> },

      // AI
      { path: '/ai',                           element: <LazyPage><AIAssistant /></LazyPage> },

      // Jobs
      { path: '/jobs',                         element: <LazyPage><Jobs /></LazyPage> },
      { path: '/jobs/:slug',                   element: <LazyPage><JobDetails /></LazyPage> },

      // Forum
      { path: '/forum',                        element: <LazyPage><Forum /></LazyPage> },
      { path: '/forum/:id',                    element: <LazyPage><ForumThread /></LazyPage> },

      // Chat
      { path: '/chat',                         element: <LazyPage><Chat /></LazyPage> },

      // Resume & Interview
      { path: '/resume',                       element: <LazyPage><ResumeBuilder /></LazyPage> },

      // Profile & Certificates
      { path: '/profile',                      element: <LazyPage><Profile /></LazyPage> },
      { path: '/profile/:userId',              element: <LazyPage><Profile /></LazyPage> },
      { path: '/certificates',                 element: <LazyPage><Certificates /></LazyPage> },

      // Referral & Badges
      { path: '/referral',                     element: <LazyPage><Referral /></LazyPage> },
      { path: '/badges',                       element: <LazyPage><Badges /></LazyPage> },

      // Billing
      { path: '/billing',                      element: <LazyPage><Billing /></LazyPage> },
    ],
  },

  // ── Admin ─────────────────────────────────────────────────────────────────
  {
    path: '/admin',
    element: (
      <ProtectedRoute roles={['admin']}>
        <LazyPage><Admin /></LazyPage>
      </ProtectedRoute>
    ),
  },
  {
    path: '/access-denied',
    element: (
      <div className="flex min-h-screen items-center justify-center bg-[#06070f] text-white">
        <div className="rounded-3xl border border-white/10 bg-[#0f172a] p-10 text-center shadow-2xl shadow-black/30">
          <h1 className="text-3xl font-bold">Access denied</h1>
          <p className="mt-3 text-sm text-slate-400">You do not have permission to view this page.</p>
        </div>
      </div>
    )
  },

  // ── Catch-all ─────────────────────────────────────────────────────────────
  { path: '*', element: <NotFound /> },
];

export function createAppRouter() {
  if (typeof window === 'undefined') {
    throw new Error('createAppRouter() can only be called in a browser environment');
  }
  return createBrowserRouter(appRoutes);
}
