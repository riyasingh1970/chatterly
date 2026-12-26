import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../api";

// Save profile information
export const saveOnboardingProfile = createAsyncThunk(
  "onboarding/saveProfile",
  async (profile, { rejectWithValue }) => {
    try {
      const res = await API.put("/onboarding/profile", profile);
      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Unable to save profile",
      );
    }
  },
);

// Save profile and cover images
export const saveOnboardingImages = createAsyncThunk(
  "onboarding/saveImages",
  async ({ profileImg, coverImg }, { rejectWithValue }) => {
    try {
      const formData = new FormData();

      if (profileImg) {
        formData.append("profileImg", profileImg);
      }

      if (coverImg) {
        formData.append("coverImg", coverImg);
      }

      const res = await API.put("/onboarding/images", formData);

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Unable to save images",
      );
    }
  },
);

// Save interests
export const saveOnboardingInterests = createAsyncThunk(
  "onboarding/saveInterests",
  async (interests, { rejectWithValue }) => {
    try {
      await API.put("/onboarding/interests", { interests });

      return interests;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Unable to save interests",
      );
    }
  },
);

// Get suggested users
export const fetchSuggestedUsers = createAsyncThunk(
  "onboarding/fetchSuggestions",
  async (_, { rejectWithValue }) => {
    try {
      const res = await API.get("/onboarding/suggestions");

      // Supports an array or an object containing users
      return Array.isArray(res.data)
        ? res.data
        : res.data.users || res.data.suggestions || [];
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Unable to load suggestions",
      );
    }
  },
);

// Follow user
export const followSuggestedUser = createAsyncThunk(
  "onboarding/followUser",
  async (userId, { rejectWithValue }) => {
    try {
      await API.post(`/onboarding/follow/${userId}`);

      return userId;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Unable to follow user",
      );
    }
  },
);

// Unfollow user
export const unfollowSuggestedUser = createAsyncThunk(
  "onboarding/unfollowUser",
  async (userId, { rejectWithValue }) => {
    try {
      await API.delete(`/onboarding/follow/${userId}`);

      return userId;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Unable to unfollow user",
      );
    }
  },
);

// Complete onboarding
export const completeOnboarding = createAsyncThunk(
  "onboarding/complete",
  async (_, { rejectWithValue }) => {
    try {
      const res = await API.put("/onboarding/complete");

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Unable to complete onboarding",
      );
    }
  },
);

const initialState = {
  step: 0,

  profile: {
    bio: "",
    location: "",
    url: "",
  },

  interests: [],

  suggestions: [],
  following: [],

  loading: false,
  suggestionsLoading: false,
  followingLoadingId: null,

  error: null,
  completed: false,
};

const onboardingSlice = createSlice({
  name: "onboarding",

  initialState,

  reducers: {
    nextStep: (state) => {
      state.step = Math.min(state.step + 1, 3);
      state.error = null;
    },

    previousStep: (state) => {
      state.step = Math.max(state.step - 1, 0);
      state.error = null;
    },

    setStep: (state, action) => {
      state.step = action.payload;
    },

    setProfile: (state, action) => {
      state.profile = {
        ...state.profile,
        ...action.payload,
      };
    },

    setInterests: (state, action) => {
      state.interests = action.payload;
    },

    clearError: (state) => {
      state.error = null;
    },

    resetOnboarding: () => initialState,
  },

  extraReducers: (builder) => {
    builder

      // PROFILE
      .addCase(saveOnboardingProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveOnboardingProfile.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(saveOnboardingProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // IMAGES
      .addCase(saveOnboardingImages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveOnboardingImages.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(saveOnboardingImages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // INTERESTS
      .addCase(saveOnboardingInterests.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(saveOnboardingInterests.fulfilled, (state, action) => {
        state.loading = false;
        state.interests = action.payload;
      })
      .addCase(saveOnboardingInterests.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // SUGGESTIONS
      .addCase(fetchSuggestedUsers.pending, (state) => {
        state.suggestionsLoading = true;
        state.error = null;
      })
      .addCase(fetchSuggestedUsers.fulfilled, (state, action) => {
        state.suggestionsLoading = false;
        state.suggestions = action.payload;

        state.following = action.payload
          .filter((user) => user.isFollowing)
          .map((user) => user._id);
      })
      .addCase(fetchSuggestedUsers.rejected, (state, action) => {
        state.suggestionsLoading = false;
        state.error = action.payload;
      })

      // FOLLOW
      .addCase(followSuggestedUser.pending, (state, action) => {
        state.followingLoadingId = action.meta.arg;
        state.error = null;
      })
      .addCase(followSuggestedUser.fulfilled, (state, action) => {
        state.followingLoadingId = null;

        if (!state.following.includes(action.payload)) {
          state.following.push(action.payload);
        }
      })
      .addCase(followSuggestedUser.rejected, (state, action) => {
        state.followingLoadingId = null;
        state.error = action.payload;
      })

      // UNFOLLOW
      .addCase(unfollowSuggestedUser.pending, (state, action) => {
        state.followingLoadingId = action.meta.arg;
        state.error = null;
      })
      .addCase(unfollowSuggestedUser.fulfilled, (state, action) => {
        state.followingLoadingId = null;

        state.following = state.following.filter((id) => id !== action.payload);
      })
      .addCase(unfollowSuggestedUser.rejected, (state, action) => {
        state.followingLoadingId = null;
        state.error = action.payload;
      })

      // COMPLETE
      .addCase(completeOnboarding.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(completeOnboarding.fulfilled, (state) => {
        state.loading = false;
        state.completed = true;
      })
      .addCase(completeOnboarding.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  nextStep,
  previousStep,
  setStep,
  setProfile,
  setInterests,
  clearError,
  resetOnboarding,
} = onboardingSlice.actions;

export default onboardingSlice.reducer;
