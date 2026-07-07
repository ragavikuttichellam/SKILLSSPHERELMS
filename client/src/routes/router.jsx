// client/src/routes/router.jsx
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// ── Layouts ───────────────────────────────────────────────────────────────────
import AppLayout from '../components/layout/AppLayout';

// ── Public pages ──────────────────────────────────────────────────────────────
import Landing from '../views/Landing';
import { Login, Register, ForgotPassword } from '../views/AuthPages';

// ── Dashboard ─────────────────────────────────────────────────────────────────
import StudentDashboard from '../pages/dashboard/StudentDashboard';

// ── Admin ─────────────────────────────────────────────────────────────────────
import Admin from '../views/Admin';

// ── Courses ───────────────────────────────────────────────────────────────────
import Courses from '../views/Courses';
import { CourseDetails, VideoLearning } from '../views/FeaturePages';

// ── Coding ────────────────────────────────────────────────────────────────────
import CodingArena from '../pages/coding/CodingArena';
import CodingProblem from '../pages/coding/CodingProblem';

// ── AI ────────────────────────────────────────────────────────────────────────
import AIAssistant from '../views/AiAssistant';

// ── Jobs ──────────────────────────────────────────────────────────────────────
import Jobs from '../views/Jobs';
import { JobDetails } from '../views/FeaturePages';

// ── Forum ─────────────────────────────────────────────────────────────────────
import Forum from '../views/Forum';
import ForumThread from '../views/ForumThread';

// ── Chat ──────────────────────────────────────────────────────────────────────
import Chat from '../views/Chat';

// ── Resume / Interview ────────────────────────────────────────────────────────
import { ResumeBuilder, Certificates } from '../views/FeaturePages';

// ── Profile ───────────────────────────────────────────────────────────────────
import { Profile } from '../views/FeaturePages';

// ── Referral / Badges ─────────────────────────────────────────────────────────
import Referral from '../views/Referrals';
import Badges from '../views/Badges';

// ── Billing ───────────────────────────────────────────────────────────────────
import Billing from '../views/Billing';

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
  const { isAuthenticated, isInitializing } = useSelector((s) => s.auth);
  if (isInitializing) return null;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
}

// ── Router ────────────────────────────────────────────────────────────────────

export const appRoutes = [
  // ── Public ────────────────────────────────────────────────────────────────
  { path: '/', element: <Landing /> },
  {
    path: '/login',
    element: <GuestRoute><Login /></GuestRoute>,
  },
  {
    path: '/register',
    element: <GuestRoute><Register /></GuestRoute>,
  },
  {
    path: '/forgot-password',
    element: <ForgotPassword />,
  },

  // ── Protected — App shell ─────────────────────────────────────────────────
  {
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { path: '/dashboard',                    element: <StudentDashboard /> },

      // Courses
      { path: '/courses',                      element: <Courses /> },
      { path: '/courses/:slug',                element: <CourseDetails /> },
      { path: '/learn/:courseId/:lessonId',    element: <VideoLearning /> },

      // Coding
      { path: '/coding',                       element: <CodingArena /> },
      { path: '/coding/:id',                   element: <CodingProblem /> },

      // AI
      { path: '/ai',                           element: <AIAssistant /> },

      // Jobs
      { path: '/jobs',                         element: <Jobs /> },
      { path: '/jobs/:slug',                   element: <JobDetails /> },

      // Forum
      { path: '/forum',                        element: <Forum /> },
      { path: '/forum/:id',                    element: <ForumThread /> },

      // Chat
      { path: '/chat',                         element: <Chat /> },

      // Resume & Interview
      { path: '/resume',                       element: <ResumeBuilder /> },

      // Profile & Certificates
      { path: '/profile',                      element: <Profile /> },
      { path: '/profile/:userId',              element: <Profile /> },
      { path: '/certificates',                 element: <Certificates /> },

      // Referral & Badges
      { path: '/referral',                     element: <Referral /> },
      { path: '/badges',                       element: <Badges /> },

      // Billing
      { path: '/billing',                      element: <Billing /> },
    ],
  },

  // ── Admin ─────────────────────────────────────────────────────────────────
  {
    path: '/admin',
    element: (
      <ProtectedRoute roles={['admin']}>
        <Admin />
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