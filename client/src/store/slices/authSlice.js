
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '../../services/api';




const TOKEN_KEY = 'skillsphere_access_token';
const hasStoredToken = () => Boolean(localStorage.getItem(TOKEN_KEY));
const clearStoredToken = () => localStorage.removeItem(TOKEN_KEY);
const getErrorMessage = (error, fallback) =>
  error.response?.data?.message ||
  error.response?.data?.errors?.[0]?.msg ||
  error.message ||
  fallback;

// Returns the correct post-login route for the user's role.
export function roleHomePath(user) {
  return user?.role === 'admin' ? '/admin' : '/dashboard';
}

export const loginUser = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', payload);
    localStorage.setItem(TOKEN_KEY, data.accessToken);
    if (import.meta.env.DEV) console.debug('[auth] login succeeded');
    return data.user;
  } catch (error) {
    clearStoredToken();
    return rejectWithValue(getErrorMessage(error, 'Unable to login'));
  }
});

export const registerUser = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem(TOKEN_KEY, data.accessToken);
    if (import.meta.env.DEV) console.debug('[auth] registration succeeded');
    return data.user;
  } catch (error) {
    clearStoredToken();
    return rejectWithValue(getErrorMessage(error, 'Unable to register'));
  }
});

export const loadSession = createAsyncThunk('auth/loadSession', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/users/me');
    if (import.meta.env.DEV) console.debug('[auth] session loaded');
    return data.user;
  } catch (error) {
    return rejectWithValue(getErrorMessage(error, 'Session validation failed'));
  }
});

export const logoutUser = createAsyncThunk('auth/logoutUser', async (_, { rejectWithValue }) => {
  try {
    await api.post('/auth/logout');
    clearStoredToken();
  } catch (error) {
    clearStoredToken();
    return rejectWithValue(getErrorMessage(error, 'Unable to logout'));
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isAuthenticated: false,
    isInitializing: hasStoredToken(),
    isInitialized: !hasStoredToken(),
    status: 'idle',
    error: null
  },
  reducers: {
    logout(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.isInitializing = false;
      state.isInitialized = true;
      clearStoredToken();
    },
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
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isInitializing = false;
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error?.message ?? 'Unable to login';
        state.isAuthenticated = false;
        state.user = null;
        state.isInitializing = false;
        state.isInitialized = true;
      })
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isInitializing = false;
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error?.message ?? 'Unable to register';
        state.isAuthenticated = false;
        state.user = null;
        state.isInitializing = false;
        state.isInitialized = true;
      })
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
        clearStoredToken();
        state.user = null;
        state.isAuthenticated = false;
        state.isInitializing = false;
        state.isInitialized = true;
        state.status = 'failed';
        state.error = action.payload ?? action.error?.message ?? 'Session validation failed';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isInitializing = false;
        state.isInitialized = true;
        state.status = 'idle';
        state.error = null;
      })
      // Clear error on logout even if the server call failed — token is cleared either way.
      .addCase(logoutUser.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isInitializing = false;
        state.isInitialized = true;
        state.status = 'idle';
        state.error = null;
      });
  }
});

export const { logout, setUser, finishAuthInitialization } = authSlice.actions;
export default authSlice.reducer;