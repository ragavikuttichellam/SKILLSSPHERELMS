
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

import PageShell from '../components/PageShell';
import { Register, Login, ForgotPassword  } from '../views/AuthPages';
import Landing from '../views/Landing';
import Dashboard from '../views/Dashboard';
import Courses from '../views/Courses';
import { CodingList, CodingEditor } from '../views/Coding';
import Jobs from '../views/Jobs';
import Badges from '../views/Badges';
import Admin from '../views/Admin';
import AiAssistant from '../views/AiAssistant';
import Chat from '../views/Chat';
import Forum, { ForumThread } from '../views/Forum';
import Billing from '../views/Billing';
import Referrals from '../views/Referrals';
import {
  Applications,
  Certificates,
  CourseDetails,
  JobDetails,
  Profile,
  ResumeBuilder,
  VideoLearning
} from '../views/FeaturePages';

function RoleRedirect() {
  const { user, isAuthenticated, isInitializing, isInitialized } = useSelector((state) => state.auth);
  if (isInitializing || !isInitialized) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
}

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, isAuthenticated, isInitializing, isInitialized } = useSelector((state) => state.auth);

  if (isInitializing || !isInitialized) {
    return (
      <div className="min-h-screen bg-[#0d0d0f] p-10 text-slate-300" role="status" aria-live="polite">
        Verifying your session...
      </div>
    );
  }

  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') {
    return <div className="min-h-screen bg-[#0d0d0f] p-10 text-2xl font-bold text-white">Access denied.</div>;
  }
  return children;
}

const studentRoutes = [
  { path: 'dashboard', element: <Dashboard /> },
  { path: 'courses', element: <Courses /> },
  { path: 'courses/:slug', element: <CourseDetails /> },
  { path: 'learn/:courseId/:lessonId', element: <VideoLearning /> },
  { path: 'coding', element: <CodingList /> },
  { path: 'coding/:id', element: <CodingEditor /> },
  { path: 'jobs', element: <Jobs /> },
  { path: 'jobs/:slug', element: <JobDetails /> },
  { path: 'forum', element: <Forum /> },
  { path: 'forum/:id', element: <ForumThread /> },
  { path: 'ai', element: <AiAssistant /> },
  { path: 'chat', element: <Chat /> },
  { path: 'badges', element: <Badges /> },
  { path: 'applications', element: <Applications /> },
  { path: 'certificates', element: <Certificates /> },
  { path: 'resume', element: <ResumeBuilder /> },
  { path: 'profile', element: <Profile /> },
  { path: 'refer', element: <Referrals /> },
  { path: 'billing', element: <Billing /> }
];

const adminRoutes = [
  { index: true, element: <Admin module="dashboard" /> },
  { path: 'users', element: <Admin module="users" /> },
  { path: 'courses', element: <Admin module="courses" /> },
  { path: 'jobs', element: <Admin module="jobs" /> },
  { path: 'applications', element: <Admin module="applications" /> },
  { path: 'certificates', element: <Admin module="certificates" /> },
  { path: 'billing', element: <Admin module="billing" /> },
  { path: 'analytics', element: <Admin module="analytics" /> },
  { path: 'settings', element: <Admin module="settings" /> }
];
export const appRoutes = [
  { path: '/', element: <Landing /> },
  { path: '/register', element: <Register /> },
  { path: '/login', element:  <Login /> },
  { path: '/forgot-password', element: <ForgotPassword /> },
  { path: '/home', element: <RoleRedirect /> },
   
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <PageShell />
      </ProtectedRoute>
    ),
    children: studentRoutes
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute adminOnly>
        <PageShell />
      </ProtectedRoute>
    ),
    children: adminRoutes
  },
  {
    path: '/access-denied',
    element: <div className="min-h-screen bg-[#0d0d0f] p-10 text-2xl font-bold text-white">Access denied.</div>
  },
  { path: '*', element: <Navigate to="/" replace /> }
];

export const router = createBrowserRouter(appRoutes);