import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import authReducer, { finishAuthInitialization, loadSession } from './authSlice';

const storage = typeof window !== 'undefined' && window.localStorage ? window.localStorage : {
  data: {},
  clear() {
    this.data = {};
  },
  getItem(key) {
    return this.data[key] ?? null;
  },
  setItem(key, value) {
    this.data[key] = String(value);
  },
  removeItem(key) {
    delete this.data[key];
  }
};

describe('authSlice', () => {
  beforeEach(() => storage.clear());
  afterEach(() => storage.clear());

  it('marks the user authenticated after a successful session load', () => {
    const user = { id: 'u1', role: 'student' };
    const initialState = {
      user: null,
      isAuthenticated: false,
      isInitializing: true,
      isInitialized: false,
      status: 'loading',
      error: null
    };

    // loadSession.fulfilled expects (payload, requestId, arg) — not a nested object.
    const nextState = authReducer(
      initialState,
      loadSession.fulfilled(user, 'request-id', undefined)
    );

    expect(nextState.user).toEqual(user);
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

  it('resets auth state when session loading fails', () => {
    const initialState = {
      user: { id: 'u1', role: 'admin' },
      isAuthenticated: true,
      isInitializing: true,
      isInitialized: false,
      status: 'loading',
      error: null
    };

    // loadSession.rejected expects (error, requestId, arg, rejectedValue).
    // Pass a serializable error message, not a raw Error object.
    const nextState = authReducer(
      initialState,
      loadSession.rejected(null, 'request-id', undefined, 'Unauthorized')
    );

    expect(nextState.user).toBeNull();
    expect(nextState.isAuthenticated).toBe(false);
    expect(nextState.isInitializing).toBe(false);
    expect(nextState.isInitialized).toBe(true);
    expect(nextState.status).toBe('failed');
    expect(nextState.error).toBe('Unauthorized');
  });
});