import { createBrowserRouter } from 'react-router-dom';
import PageShell from '../components/PageShell.jsx';
import ProtectedRoute from '../components/ProtectedRoute.jsx';

import Landing from '../views/Landing.jsx';
import Dashboard from '../views/Dashboard.jsx';
import Courses from '../views/Courses.jsx';
import Jobs from '../views/Jobs.jsx';
import Admin from '../views/Admin.jsx';
import StaticPage from '../views/StaticPage.jsx';

import {
AuthPages, ForgotPassword,
} from '../views/AuthPages.jsx';

import {
AiAssistant,
Applications,
Certificates,
CourseDetails,
JobDetails,
Pricing,
Profile,
ResumeBuilder,
VideoLearning
} from '../views/FeaturePages.jsx';

import ProfileSettings from '../views/ProfileSettings.jsx';

export const router = createBrowserRouter([
{
path: '/',
element: <Landing  />,
},

  { path: 'pricing', element: <Pricing /> },
  { path: 'login', element: <AuthPages page="Login" /> },
  { path: 'register', element: <AuthPages page="Register" /> },
  { path: 'forgot-password', element: <ForgotPassword /> },
 

  { path: 'courses', element: <Courses /> },
  { path: 'courses/:slug', element: <CourseDetails /> },

  { path: 'jobs', element: <Jobs /> },
  { path: 'jobs/:slug', element: <JobDetails /> },

  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <PageShell />,
        children: [
      { path: 'dashboard', element: <Dashboard /> },
      { path: 'ai-assistant', element: <AiAssistant /> },
      { path: 'resume', element: <ResumeBuilder /> },
      { path: 'applications', element: <Applications /> },
      { path: 'certificates', element: <Certificates /> },
      { path: 'profile', element: <Profile /> },
      { path: 'profile/settings', element: <ProfileSettings /> },
      { path: 'learn/:courseId/:lessonId', element: <VideoLearning /> }
    ]
  },

  {
    element: <ProtectedRoute roles={['admin']} />,
    children: [
      { path: 'admin', element: <Admin module="dashboard" /> },
      { path: 'admin/users', element: <Admin module="users" /> },
      { path: 'admin/courses', element: <Admin module="courses" /> },
      { path: 'admin/jobs', element: <Admin module="jobs" /> },
      { path: 'admin/applications', element: <Admin module="applications" /> },
      { path: 'admin/certificates', element: <Admin module="certificates" /> },
      { path: 'admin/analytics', element: <Admin module="analytics" /> },
      { path: 'admin/settings', element: <Admin module="settings" /> }
    ]
  }
]


}
]);
