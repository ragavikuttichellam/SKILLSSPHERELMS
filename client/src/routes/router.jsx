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
  if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function GuestRoute({ children }) {
  const { isAuthenticated, isInitializing } = useSelector((s) => s.auth);
  if (isInitializing) return null;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
}

// ── Router ────────────────────────────────────────────────────────────────────

export const router = createBrowserRouter([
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

  // ── Catch-all ─────────────────────────────────────────────────────────────
  { path: '*', element: <NotFound /> },
]);