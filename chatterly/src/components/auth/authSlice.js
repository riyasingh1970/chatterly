import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  authUser: JSON.parse(localStorage.getItem("user")) || null,
  isAuthenticated: !!localStorage.getItem("user"),
};

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    setAuthUser: (state, action) => {
      state.authUser = action.payload;
      state.isAuthenticated = true;
    },

    updateAuthUser: (state, action) => {
      if (state.authUser) {
        state.authUser = {
          ...state.authUser,
          ...action.payload,
        };
      }
    },

    clearAuthUser: (state) => {
      state.authUser = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setAuthUser, updateAuthUser, clearAuthUser } = authSlice.actions;

export default authSlice.reducer;
