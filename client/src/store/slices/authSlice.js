import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api, setAccessToken, clearAccessToken } from '../../services/api';

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message ||
  error.response?.data?.errors?.[0]?.msg ||
  error.message ||
  fallback;

// Returns the correct post-login route for the user's role.
export function roleHomePath(user) {
  const paths = {
    admin: '/admin',
    trainer: '/trainer',
    recruiter: '/recruiter',
    student: '/dashboard',
  };
  return paths[user?.role] || '/dashboard';
}

// ── Thunks ────────────────────────────────────────────────────────────────────

export const login = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', payload);
    setAccessToken(data.accessToken);
    if (import.meta.env.DEV) console.debug('[auth] login succeeded');
    return data.user;
  } catch (error) {
    clearAccessToken();
    return rejectWithValue(getErrorMessage(error, 'Unable to login'));
  }
});

export const register = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', payload);
    setAccessToken(data.accessToken);
    if (import.meta.env.DEV) console.debug('[auth] registration succeeded');
    return data.user;
  } catch (error) {
    clearAccessToken();
    return rejectWithValue(getErrorMessage(error, 'Unable to register'));
  }
});

// Called on app boot — uses the httpOnly refresh-token cookie to restore the session.
// No localStorage needed: api.js refresh interceptor handles the token in memory.
export const loadSession = createAsyncThunk('auth/loadSession', async (_, { rejectWithValue }) => {
  try {
    // First silently refresh to get a fresh access token into memory
    const { data: refreshData } = await api.post('/auth/refresh');
    setAccessToken(refreshData.accessToken);

    // Then fetch the full user profile
    const { data } = await api.get('/users/me');
    if (import.meta.env.DEV) console.debug('[auth] session loaded');
    return data.user ?? refreshData.user;
  } catch (error) {
    clearAccessToken();
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem('skillsphere_access_token');
      } catch {
        // ignore when localStorage is unavailable or disabled
      }
    }
    return rejectWithValue(getErrorMessage(error, 'Session validation failed'));
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async (_, { rejectWithValue }) => {
  try {
    await api.post('/auth/logout');
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Unable to logout'));
  } finally {
    // Always clear the in-memory token, even if the server call fails
    clearAccessToken();
  }
});

// ── Slice ─────────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
    // On first load, attempt to restore from refresh cookie — start in initializing state
    isInitializing: true,
    isInitialized: false,
    status: 'idle',
    error: null,
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
      state.isInitializing = false;
      state.isInitialized = true;
    },
    finishAuthInitialization(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.isInitializing = false;
      state.isInitialized = true;
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ── Login ──────────────────────────────────────────────────────────────
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isInitializing = false;
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error?.message ?? 'Unable to login';
        state.isAuthenticated = false;
        state.user = null;
        state.isInitializing = false;
        state.isInitialized = true;
      })

      // ── Register ───────────────────────────────────────────────────────────
      .addCase(register.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isInitializing = false;
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error?.message ?? 'Unable to register';
        state.isAuthenticated = false;
        state.user = null;
        state.isInitializing = false;
        state.isInitialized = true;
      })

      // ── Load session ───────────────────────────────────────────────────────
      .addCase(loadSession.pending, (state) => {
        state.status = 'loading';
        state.error = null;
        state.isInitializing = true;
        state.isInitialized = false;
      })
      .addCase(loadSession.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isInitializing = false;
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(loadSession.rejected, (state, action) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isInitializing = false;
        state.isInitialized = true;
        state.status = 'failed';
        state.error = action.payload ?? action.error?.message ?? 'Session validation failed';
      })

      // ── Logout ─────────────────────────────────────────────────────────────
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isInitializing = false;
        state.isInitialized = true;
        state.status = 'idle';
        state.error = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        // Token is cleared in the thunk's finally block regardless
        state.user = null;
        state.isAuthenticated = false;
        state.isInitializing = false;
        state.isInitialized = true;
        state.status = 'idle';
        state.error = null;
      });
  },
});

export const { setUser, finishAuthInitialization } = authSlice.actions;
export default authSlice.reducer;
