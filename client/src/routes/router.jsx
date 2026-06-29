// client/src/routes/router.jsx
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Layouts
import AppLayout from '../components/layout/AppLayout';


// Pages
import Landing from '../pages/landing/Landing';
import { Login, Register, ForgotPassword } from '../pages/auth/AuthPages';
import StudentDashboard from '../pages/dashboard/StudentDashboard';
import AdminDashboard from '../pages/admin/AdminDashboard';
import InstructorDashboard from '../pages/dashboard/InstructorDashboard';
import CourseList from '../pages/courses/CourseList';
import CourseDetail from '../pages/courses/CourseDetail';
import VideoLearning from '../pages/courses/VideoLearning';
import CodingArena from '../pages/coding/CodingArena';
import CodingProblem from '../pages/coding/CodingProblem';
import AIAssistant from '../pages/ai/AIAssistant';
import JobPortal from '../pages/jobs/JobPortal';
import JobDetail from '../pages/jobs/JobDetail';
import Forum from '../pages/forum/Forum';
import ForumThread from '../pages/forum/ForumThread';
import Chat from '../pages/chat/Chat';
import ResumeBuilder from '../pages/resume/ResumeBuilder';
import MockInterview from '../pages/interview/MockInterview';
import Profile from '../pages/profile/Profile';
import Referral from '../pages/referral/Referral'
import Badges from '../pages/badges/Badges';
import Certificates from '../pages/profile/Certificates';
import NotFound from '../pages/NotFound';

// Guards
function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user, isInitializing } = useSelector(s => s.auth);
  if (isInitializing) return <div className="flex h-screen items-center justify-center bg-[#06070f]"><div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" /></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user?.role)) return <Navigate to="/dashboard" replace />;
  return children;
}

function GuestRoute({ children }) {
  const { isAuthenticated, isInitializing } = useSelector(s => s.auth);
  if (isInitializing) return null;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
}

export const router = createBrowserRouter([
  // Public
  { path: '/', element: <Landing /> },
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <GuestRoute><Login /></GuestRoute> },
      { path: '/register', element: <GuestRoute><Register /></GuestRoute> },
      { path: '/forgot-password', element: <ForgotPassword /> },
    ]
  },

  // Protected — App shell
  {
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { path: '/dashboard', element: <StudentDashboard /> },
      { path: '/courses', element: <CourseList /> },
      { path: '/courses/:slug', element: <CourseDetail /> },
      { path: '/courses/:slug/learn/:lessonId', element: <VideoLearning /> },
      { path: '/coding', element: <CodingArena /> },
      { path: '/coding/:id', element: <CodingProblem /> },
      { path: '/ai', element: <AIAssistant /> },
      { path: '/jobs', element: <JobPortal /> },
      { path: '/jobs/:id', element: <JobDetail /> },
      { path: '/forum', element: <Forum /> },
      { path: '/forum/:id', element: <ForumThread /> },
      { path: '/chat', element: <Chat /> },
      { path: '/resume', element: <ResumeBuilder /> },
      { path: '/interview', element: <MockInterview /> },
      { path: '/profile', element: <Profile /> },
      { path: '/profile/:userId', element: <Profile /> },
      { path: '/certificates', element: <Certificates /> },
      { path: '/referral', element: <Referral /> },
      { path: '/badges', element: <Badges /> },
    ]
  },

  // Admin
  {
    path: '/admin',
    element: <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
  },

  // Instructor
  {
    path: '/instructor',
    element: <ProtectedRoute roles={['instructor', 'admin']}><InstructorDashboard /></ProtectedRoute>
  },

  { path: '*', element: <NotFound /> }
]);