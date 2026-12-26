import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./components/auth/authSlice";
import postReducer from "./components/post/postSlice";
import commentReducer from "./components/comment/commentSlice";
import bookmarkReducer from "./bookmarks/bookmarkSlice";
import profileReducer from "./profile/profileSlice";
import notificationReducer from "./notification/notificationSlice";
import onboardingReducer from "./onboarding/onboardingSlice";
import exploreReducer from "./explore/exploreSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    posts: postReducer,
    comments: commentReducer,
    bookmarks: bookmarkReducer,
    profile: profileReducer,
    notifications: notificationReducer,
    onboarding: onboardingReducer,
    explore: exploreReducer,
  },
});

// Persist logged-in user only
let previousUser = store.getState().auth.authUser;

store.subscribe(() => {
  const currentUser = store.getState().auth.authUser;

  if (currentUser !== previousUser) {
    if (currentUser) {
      localStorage.setItem("user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("user");
    }

    previousUser = currentUser;
  }
});

export default store;
