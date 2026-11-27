import { createSlice } from "@reduxjs/toolkit";

const savedProgramsSlice = createSlice({
  name: "savedPrograms",
  initialState: [],
  reducers: {
    addSavedProgram: (state, action) => {
      const program = action.payload;
      if (!program || program.id == null) return;
      const alreadySaved = state.some((item) => String(item.id) === String(program.id));
      if (!alreadySaved) state.push(program);
    },
    removeSavedProgram: (state, action) =>
      state.filter((item) => String(item.id) !== String(action.payload)),
    clearSavedPrograms: () => []
  }
});

export const { addSavedProgram, removeSavedProgram, clearSavedPrograms } =
  savedProgramsSlice.actions;
export default savedProgramsSlice.reducer;
