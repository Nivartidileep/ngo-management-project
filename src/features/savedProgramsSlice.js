import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "ngo_saved_programs_v1";

function loadSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveToStorage(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {}
}

const savedProgramsSlice = createSlice({
  name: "savedPrograms",
  initialState: loadSaved(),
  reducers: {
    toggleSavedProgram(state, action) {
      const prog = action.payload;
      if (!prog?.id) return;
      const idx = state.findIndex((item) => String(item.id) === String(prog.id));
      if (idx !== -1) {
        state.splice(idx, 1);
      } else {
        state.unshift(prog);
      }
      saveToStorage(state);
    },
    removeSavedProgram(state, action) {
      const next = state.filter((item) => String(item.id) !== String(action.payload));
      saveToStorage(next);
      return next;
    },
    clearSavedPrograms() {
      saveToStorage([]);
      return [];
    },
  },
});

export const { toggleSavedProgram, removeSavedProgram, clearSavedPrograms } =
  savedProgramsSlice.actions;

export default savedProgramsSlice.reducer;
