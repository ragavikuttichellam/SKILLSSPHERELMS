import { createBrowserRouter } from 'react-router-dom';
import PageShell from '../components/PageShell.jsx';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import Landing from '../views/Landing.jsx';
import Dashboard from '../views/Dashboard.jsx';
import Courses from '../views/Courses.jsx';
import Jobs from '../views/Jobs.jsx';
import Admin from '../views/Admin.jsx';
import StaticPage from '../views/StaticPage.jsx';
import { ForgotPassword, Login, Register, ResetPassword } from '../views/AuthPages.jsx';
import { AiAssistant, Applications, Certificates, CourseDetails, JobDetails, Pricing, Profile, ResumeBuilder, VideoLearning } from '../views/FeaturePages.jsx';
import ProfileSettings from '../views/ProfileSettings.jsx';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <PageShell />,
    children: [
      { index: true, element: <Landing /> },
      { path: 'about', element: <StaticPage eyebrow="About" title="About SkillSphere">SkillSphere combines LMS, AI career tools, job workflows, payments, and enterprise governance in one MERN platform.</StaticPage> },
      { path: 'access-denied', element: <StaticPage eyebrow="Restricted" title="Access denied">You do not have permission to view this area. Please switch accounts or return to your dashboard.</StaticPage> },
      { path: 'contact', element: <StaticPage eyebrow="Contact" title="Talk to SkillSphere">Use this page for sales, support, enterprise onboarding, and partnership inquiries.</StaticPage> },
      { path: 'pricing', element: <Pricing /> },
      { path: 'billing', element: <Pricing /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { path: 'forgot-password', element: <ForgotPassword /> },
      { path: 'reset-password', element: <ResetPassword /> },
      { path: 'courses', element: <Courses /> },
      { path: 'courses/:slug', element: <CourseDetails /> },
      { path: 'learn/:courseId/:lessonId', element: <VideoLearning /> },
      { path: 'jobs', element: <Jobs /> },
      { path: 'jobs/:slug', element: <JobDetails /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'dashboard', element: <Dashboard /> },
          { path: 'ai-assistant', element: <AiAssistant /> },
          { path: 'resume', element: <ResumeBuilder /> },
          { path: 'resume-builder', element: <ResumeBuilder /> },
          { path: 'applications', element: <Applications /> },
          { path: 'certificates', element: <Certificates /> },
          { path: 'profile', element: <Profile /> },
          { path: 'profile/settings', element: <ProfileSettings /> }
        ]
      },
      {
        element: <ProtectedRoute roles={['admin']} />,
        children: [
          { path: 'admin', element: <Admin module="dashboard" /> },
          { path: 'admin/dashboard', element: <Admin module="dashboard" /> },
          { path: 'admin/users', element: <Admin module="users" /> },
          { path: 'admin/courses', element: <Admin module="courses" /> },
          { path: 'admin/jobs', element: <Admin module="jobs" /> },
          { path: 'admin/applications', element: <Admin module="applications" /> },
          { path: 'admin/certificates', element: <Admin module="certificates" /> },
          { path: 'admin/billing', element: <Admin module="billing" /> },
          { path: 'admin/analytics', element: <Admin module="analytics" /> },
          { path: 'admin/settings', element: <Admin module="settings" /> }
        ]
      }
    ]
  }
]);
