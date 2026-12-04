import { createSlice } from '@reduxjs/toolkit';
export const MAX_COMPARE = 3;
// Kitchens a student has ticked to compare side by side; lives only in the browser session.
const compareSlice = createSlice({
  name: 'compare',
  initialState: { items: [] },
  reducers: {
    toggleCompare: (state, { payload }) => {
      const i = state.items.findIndex((k) => k.id === payload.id);
      if (i >= 0) state.items.splice(i, 1);
      else if (state.items.length < MAX_COMPARE) state.items.push(payload);
    },
    clearCompare: (state) => {
      state.items = [];
    },
  },
});
export const { toggleCompare, clearCompare } = compareSlice.actions;
export default compareSlice.reducer;
