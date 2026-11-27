import { configureStore } from "@reduxjs/toolkit";
import savedProgramsReducer from "../features/savedProgramsSlice.js";

const SAVED_PROGRAMS_KEY = "savedPrograms";

function loadSavedPrograms() {
  if (typeof window === "undefined") return [];
  try {
    const saved = JSON.parse(window.localStorage.getItem(SAVED_PROGRAMS_KEY) || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (item) =>
        item &&
        typeof item === "object" &&
        !Array.isArray(item) &&
        item.id !== undefined &&
        item.id !== null
    );
  } catch (error) {
    console.error("Unable to read saved programs from local storage.", error);
    return [];
  }
}

export const store = configureStore({
  reducer: { savedPrograms: savedProgramsReducer },
  preloadedState: { savedPrograms: loadSavedPrograms() }
});

let previousSavedPrograms = store.getState().savedPrograms;

store.subscribe(() => {
  const savedPrograms = store.getState().savedPrograms;
  if (savedPrograms === previousSavedPrograms) return;
  previousSavedPrograms = savedPrograms;
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SAVED_PROGRAMS_KEY, JSON.stringify(savedPrograms));
  } catch (error) {
    console.error("Unable to persist saved programs.", error);
  }
});
