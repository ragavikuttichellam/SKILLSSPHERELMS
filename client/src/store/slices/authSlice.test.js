import { describe, expect, it } from 'vitest';
import authReducer, { finishAuthInitialization, loadSession } from './authSlice';

describe('authSlice', () => {
  it('marks the user authenticated after a successful session load', () => {
    const initialState = {
      user: null,
      isAuthenticated: false,
      isInitializing: true,
      isInitialized: false,
      status: 'loading',
      error: null
    };

    const nextState = authReducer(
      initialState,
      loadSession.fulfilled({ user: { id: 'u1', role: 'student' } }.user, 'request-id')
    );

    expect(nextState.user).toEqual({ id: 'u1', role: 'student' });
    expect(nextState.isAuthenticated).toBe(true);
    expect(nextState.isInitializing).toBe(false);
    expect(nextState.isInitialized).toBe(true);
    expect(nextState.status).toBe('succeeded');
  });

  it('resolves to an unauthenticated state when there is no stored token', () => {
    const state = authReducer(undefined, finishAuthInitialization());

    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isInitializing).toBe(false);
    expect(state.isInitialized).toBe(true);
    expect(state.status).toBe('idle');
  });

  it('clears invalid tokens and resets auth state when session loading fails', () => {
    localStorage.setItem('skillsphere_access_token', 'expired-token');

    const initialState = {
      user: { id: 'u1', role: 'admin' },
      isAuthenticated: true,
      isInitializing: true,
      isInitialized: false,
      status: 'loading',
      error: null
    };

    const nextState = authReducer(
      initialState,
      loadSession.rejected(new Error('Unauthorized'), 'request-id')
    );

    expect(localStorage.getItem('skillsphere_access_token')).toBeNull();
    expect(nextState.user).toBeNull();
    expect(nextState.isAuthenticated).toBe(false);
    expect(nextState.isInitializing).toBe(false);
    expect(nextState.isInitialized).toBe(true);
    expect(nextState.status).toBe('failed');
    expect(nextState.error).toBe('Unauthorized');
  });
});
