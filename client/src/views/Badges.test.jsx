import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../store/slices/authSlice';
import { api } from '../services/api';
import Badges from './Badges.jsx';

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

beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockResolvedValue({
    data: [
      {
        key: 'first_steps',
        name: 'First Steps',
        description: 'Enrolled in your first course',
        icon: '🌱'
      }
    ]
  });
});

function renderBadges(preloadedState = {}) {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: {
        user: {
          name: 'Badge Tester',
          email: 'badge@test.com',
          xp: 125,
          level: 2,
          xpToNext: 200,
          streak: 4,
          badges: [
            {
              id: 'first_steps',
              name: 'First Steps',
              description: 'Enrolled in your first course',
              icon: '🌱'
            }
          ]
        },
        isAuthenticated: true,
        isInitializing: false,
        isInitialized: true,
        status: 'idle',
        error: null,
        ...preloadedState
      }
    }
  });

  render(
    <Provider store={store}>
      <Badges />
    </Provider>
  );

  return store;
}

describe('Badges view', () => {
  it('renders earned badges and fetches live badge state', async () => {
    renderBadges();

    expect(await screen.findByText(/Badges \(1 \/ 13\)/i)).toBeInTheDocument();
    expect(screen.getByText(/First Steps/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/users/me/badges');
    });
  });

  it('shows unearned badges as grayscale', async () => {
    // Simulate a user with no badges and API returning none
    vi.clearAllMocks();
    api.get.mockResolvedValue({ data: [] });

    renderBadges({ user: { badges: [] } });

    expect(await screen.findByText(/Badges \(0 \/ 13\)/i)).toBeInTheDocument();

    const badge = screen.getByText(/First Steps/i);
    const card = badge.closest('div');
    expect(card).toBeTruthy();
    // Component applies either 'grayscale' or 'opacity-40' to unearned badges
    expect(card.className).toMatch(/grayscale|opacity-40/);
  });
});
