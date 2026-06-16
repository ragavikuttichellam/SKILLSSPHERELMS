import { createSlice } from '@reduxjs/toolkit';

const DARK_MODE_KEY = 'skillsphere_dark_mode';

// Rehydrate from localStorage so the user's preference survives page refresh.
// Apply the class immediately to avoid a flash of the wrong theme on load.
const storedDark = localStorage.getItem(DARK_MODE_KEY) === 'true';
document.documentElement.classList.toggle('dark', storedDark);

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    darkMode: storedDark
  },
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
      document.documentElement.classList.toggle('dark', state.darkMode);
      localStorage.setItem(DARK_MODE_KEY, String(state.darkMode));
    }
  }
});

export const { toggleDarkMode } = uiSlice.actions;
export default uiSlice.reducer;