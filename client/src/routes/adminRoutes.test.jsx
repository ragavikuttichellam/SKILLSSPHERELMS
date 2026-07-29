import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import authReducer from '../store/slices/authSlice';
import uiReducer from '../store/slices/uiSlice';
import { appRoutes } from './router.jsx';
import { api } from '../services/api';

vi.mock('../services/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() }
    }
  }
}));

function renderRoute(path, authState) {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer
    },
    preloadedState: {
      auth: {
        user: null,
        isAuthenticated: false,
        isInitializing: false,
        isInitialized: true,
        status: 'idle',
        error: null,
        ...authState
      }
    }
  });

  const router = createMemoryRouter(appRoutes, {
    initialEntries: [path]
  });

  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  );
}

beforeEach(() => {
  vi.clearAllMocks();

  api.get.mockImplementation((url) => {
    if (url === '/admin/analytics') {
      return Promise.resolve({
        data: {
          users: 4,
          courses: 3,
          jobs: 2,
          applications: 1,
          revenue: 49900,
          unreadNotifications: 0
        }
      });
    }

    if (url === '/courses') {
      return Promise.resolve({
        data: [
          {
            _id: 'course-1',
            slug: 'react-pro',
            title: 'React Pro',
            price: 0,
            lessons: []
          }
        ]
      });
    }

    if (url === '/coding/challenges') {
      return Promise.resolve({
        data: {
          success: true,
          data: [
            {
              _id: 'challenge-1',
              title: 'Two Sum',
              difficulty: 'easy',
              language: 'javascript'
            }
          ]
        }
      });
    }

    if (url === '/coding/challenges/challenge-1') {
      return Promise.resolve({
        data: {
          success: true,
          data: {
            _id: 'challenge-1',
            title: 'Two Sum',
            description: 'Return indices for a target sum.',
            difficulty: 'easy',
            language: 'javascript',
            starterCode: 'console.log("ok")',
            testCases: [{ stdin: '1 2 3', expectedOutput: '3', hidden: false }]
          }
        }
      });
    }

    return Promise.resolve({ data: [] });
  });

  api.post.mockImplementation((url) => {
    if (url === '/coding/challenges/challenge-1/run') {
      return Promise.resolve({ data: { success: true, stdout: 'ok', stderr: '' } });
    }

    if (url === '/coding/challenges/challenge-1/submit') {
      return Promise.resolve({ data: { success: true, passed: true, total: 1, passedCount: 1, results: [] } });
    }

    return Promise.resolve({ data: {} });
  });
});

describe('real app routes', () => {
  it('grants /admin access to admin users', async () => {
    renderRoute('/admin', {
      user: {
        id: 'admin-1',
        role: 'admin',
        name: 'Admin User'
      },
      isAuthenticated: true
    });

    expect(await screen.findByText(/Admin Dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/Admin Dashboard/i)).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/admin/analytics');
  });

  it('denies /admin access to non-admin users', async () => {
    renderRoute('/admin', {
      user: {
        id: 'student-1',
        role: 'student',
        name: 'Student User'
      },
      isAuthenticated: true
    });

    expect(await screen.findByText(/Access denied/i)).toBeInTheDocument();
    expect(screen.queryByText(/Admin Dashboard/i)).not.toBeInTheDocument();
  });

  it('renders the course listing for /courses without requesting an undefined slug', async () => {
    renderRoute('/courses', {
      user: {
        id: 'student-1',
        role: 'student',
        name: 'Student User'
      },
      isAuthenticated: true
    });

    expect(await screen.findByText(/All courses/i)).toBeInTheDocument();
    expect(await screen.findByText(/React Pro/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/courses', {
        params: {}
      });
    });

    expect(api.get).not.toHaveBeenCalledWith('/courses/undefined');
  });

  it('renders the coding challenge list route', async () => {
    renderRoute('/coding', {
      user: {
        id: 'student-1',
        role: 'student',
        name: 'Student User'
      },
      isAuthenticated: true
    });

    expect(await screen.findByText(/Coding challenges/i)).toBeInTheDocument();
    expect(await screen.findByText(/Two Sum/i)).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/coding/challenges');
  });

  it('loads coding challenge details through the backend challenge endpoint', async () => {
    renderRoute('/coding/challenge-1', {
      user: {
        id: 'student-1',
        role: 'student',
        name: 'Student User'
      },
      isAuthenticated: true
    });

    expect(await screen.findByText(/Two Sum/i)).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('/coding/challenges/challenge-1');
    expect(api.get).not.toHaveBeenCalledWith('/coding/challenge-1');
  });

  it('redirects authenticated guest-route visitors to their role home', async () => {
    renderRoute('/login', {
      user: {
        id: 'recruiter-1',
        role: 'recruiter',
        name: 'Recruiter User'
      },
      isAuthenticated: true
    });

    expect(await screen.findByText(/Find your next career move/i)).toBeInTheDocument();
  });
});
