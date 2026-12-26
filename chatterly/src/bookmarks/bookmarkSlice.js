import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  bookmarks: [],
};

const bookmarkSlice = createSlice({
  name: "bookmarks",
  initialState,
  reducers: {
    setBookmarks: (state, action) => {
      state.bookmarks = action.payload;
    },

    addBookmark: (state, action) => {
      const exists = state.bookmarks.some(
        (post) => post._id === action.payload._id,
      );

      if (!exists) {
        state.bookmarks.unshift(action.payload);
      }
    },

    removeBookmark: (state, action) => {
      state.bookmarks = state.bookmarks.filter(
        (post) => post._id !== action.payload,
      );
    },

    clearBookmarks: (state) => {
      state.bookmarks = [];
    },
  },
});

export const { setBookmarks, addBookmark, removeBookmark, clearBookmarks } =
  bookmarkSlice.actions;

export default bookmarkSlice.reducer;
