import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import authReducer from './store/slices/authSlice';
import uiReducer from './store/slices/uiSlice';
import Landing from './views/Landing.jsx';

function renderLanding() {
  const store = configureStore({
    reducer: {
      auth: authReducer,
      ui: uiReducer
    }
  });

  const router = createMemoryRouter([{ path: '/', element: <Landing /> }], {
    initialEntries: ['/']
  });

  render(
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  );
}

describe('SkillSphere app', () => {
  it('renders the SkillSphere landing shell', () => {
    renderLanding();

    expect(screen.getAllByText(/SkillSphere/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/AI powered career growth platform/i)).toBeInTheDocument();
    expect(screen.getByText(/₹499\/month/i)).toBeInTheDocument();
  });
});
