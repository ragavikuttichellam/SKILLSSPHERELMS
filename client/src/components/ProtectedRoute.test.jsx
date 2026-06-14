import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import authReducer from '../store/slices/authSlice';
import uiReducer from '../store/slices/uiSlice';

function renderProtectedRoute({
  initialEntries = ['/protected'],
  roles,
  authState
} = {}) {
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

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route element={<ProtectedRoute roles={roles} />}>
            <Route path="/protected" element={<div>Protected content</div>} />
          </Route>
          <Route path="/login" element={<div>Login page</div>} />
          <Route path="/access-denied" element={<div>Access denied</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}

describe('ProtectedRoute', () => {
  it('redirects unauthenticated users to login', async () => {
    renderProtectedRoute();

    expect(await screen.findByText(/Login page/i)).toBeInTheDocument();
    expect(screen.queryByText(/Protected content/i)).not.toBeInTheDocument();
  });

  it('allows authenticated users', async () => {
    renderProtectedRoute({
      authState: {
        user: { id: 'u1', role: 'student' },
        isAuthenticated: true
      }
    });

    expect(await screen.findByText(/Protected content/i)).toBeInTheDocument();
  });

  it('blocks unauthorized roles', async () => {
    renderProtectedRoute({
      roles: ['admin'],
      authState: {
        user: { id: 'u1', role: 'student' },
        isAuthenticated: true
      }
    });

    expect(await screen.findByText(/Access denied/i)).toBeInTheDocument();
    expect(screen.queryByText(/Protected content/i)).not.toBeInTheDocument();
  });

  it('allows authorized roles', async () => {
    renderProtectedRoute({
      roles: ['student', 'trainer', 'recruiter', 'admin'],
      authState: {
        user: { id: 'u1', role: 'trainer' },
        isAuthenticated: true
      }
    });

    expect(await screen.findByText(/Protected content/i)).toBeInTheDocument();
  });

  it('shows a loading state while auth is initializing', () => {
    renderProtectedRoute({
      authState: {
        isInitializing: true,
        isInitialized: false
      }
    });

    expect(screen.getByRole('status')).toHaveTextContent(/Verifying your session/i);
    expect(screen.queryByText(/Protected content/i)).not.toBeInTheDocument();
  });
});
