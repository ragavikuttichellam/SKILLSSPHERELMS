import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import PageShell from '../components/PageShell.jsx';
import ProtectedRoute from '../components/ProtectedRoute.jsx';
import authReducer from '../store/slices/authSlice';
import uiReducer from '../store/slices/uiSlice';
import Admin from '../views/Admin.jsx';

function renderAdminRoute(authState) {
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
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/" element={<PageShell />}>
            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="admin" element={<Admin />} />
            </Route>
            <Route path="access-denied" element={<div>Access denied</div>} />
            <Route path="login" element={<div>Login page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </Provider>
  );
}

describe('admin routes', () => {
  it('grants access to admin users', async () => {
    renderAdminRoute({
      user: { id: 'admin-1', role: 'admin' },
      isAuthenticated: true
    });

    expect(await screen.findByText(/Operate SkillSphere with confidence/i)).toBeInTheDocument();
  });

  it('denies access to non-admin users', async () => {
    renderAdminRoute({
      user: { id: 'student-1', role: 'student' },
      isAuthenticated: true
    });

    expect(await screen.findByText(/Access denied/i)).toBeInTheDocument();
    expect(screen.queryByText(/Operate SkillSphere with confidence/i)).not.toBeInTheDocument();
  });
});
