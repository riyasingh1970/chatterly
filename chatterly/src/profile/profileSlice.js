import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  profile: null,
  profilePosts: [],
  followers: [],
  following: [],
  loading: false,
  error: null,
};

const profileSlice = createSlice({
  name: "profile",
  initialState,

  reducers: {
    setProfile: (state, action) => {
      state.profile = action.payload;

      state.followers = Array.isArray(action.payload?.followers)
        ? action.payload.followers
        : [];

      state.following = Array.isArray(action.payload?.following)
        ? action.payload.following
        : [];
    },

    setProfilePosts: (state, action) => {
      state.profilePosts = action.payload;
    },

    setFollowers: (state, action) => {
      state.followers = action.payload;
    },

    setFollowing: (state, action) => {
      state.following = action.payload;
    },

    updateProfile: (state, action) => {
      if (state.profile) {
        state.profile = {
          ...state.profile,
          ...action.payload,
        };

        if (Array.isArray(action.payload.followers)) {
          state.followers = action.payload.followers;
        }

        if (Array.isArray(action.payload.following)) {
          state.following = action.payload.following;
        }
      }
    },

    setProfileLoading: (state, action) => {
      state.loading = action.payload;
    },

    setProfileError: (state, action) => {
      state.error = action.payload;
    },

    clearProfile: (state) => {
      state.profile = null;
      state.profilePosts = [];
      state.followers = [];
      state.following = [];
      state.loading = false;
      state.error = null;
    },
  },
});

export const {
  setProfile,
  setProfilePosts,
  setFollowers,
  setFollowing,
  updateProfile,
  setProfileLoading,
  setProfileError,
  clearProfile,
} = profileSlice.actions;

export default profileSlice.reducer;
