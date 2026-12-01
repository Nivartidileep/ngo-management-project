import { configureStore } from "@reduxjs/toolkit";
import savedProgramsReducer from "../features/savedProgramsSlice.js";

export const store = configureStore({
  reducer: {
    savedPrograms: savedProgramsReducer,
  },
});

export default store;