import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../api";

// Search users and posts
export const searchExplore = createAsyncThunk(
  "explore/search",
  async (query, { rejectWithValue, signal }) => {
    try {
      const res = await API.get("/search", {
        params: { q: query },
        signal,
      });

      return {
        users: res.data.users || [],
        posts: res.data.posts || [],
      };
    } catch (error) {
      if (signal.aborted) {
        throw error;
      }

      return rejectWithValue(
        error.response?.data?.message || "Unable to load search results",
      );
    }
  },
);

// Fetch trending topics
export const fetchTrendingTopics = createAsyncThunk(
  "explore/fetchTrendingTopics",
  async (_, { rejectWithValue }) => {
    try {
      const res = await API.get("/explore/trending");

      return Array.isArray(res.data) ? res.data : res.data.topics || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Unable to load trending topics",
      );
    }
  },
);

const initialState = {
  users: [],
  posts: [],

  topics: [],

  searchLoading: false,
  topicsLoading: false,

  searchError: null,
  topicsError: null,
};

const exploreSlice = createSlice({
  name: "explore",
  initialState,

  reducers: {
    clearSearchResults: (state) => {
      state.users = [];
      state.posts = [];
      state.searchLoading = false;
      state.searchError = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // Search pending
      .addCase(searchExplore.pending, (state) => {
        state.searchLoading = true;
        state.searchError = null;
      })

      // Search success
      .addCase(searchExplore.fulfilled, (state, action) => {
        state.searchLoading = false;
        state.users = action.payload.users;
        state.posts = action.payload.posts;
      })

      // Search failed
      .addCase(searchExplore.rejected, (state, action) => {
        state.searchLoading = false;

        if (action.meta.aborted) return;

        state.searchError = action.payload || "Unable to load search results";
      })

      // Trending pending
      .addCase(fetchTrendingTopics.pending, (state) => {
        state.topicsLoading = true;
        state.topicsError = null;
      })

      // Trending success
      .addCase(fetchTrendingTopics.fulfilled, (state, action) => {
        state.topicsLoading = false;
        state.topics = action.payload;
      })

      // Trending failed
      .addCase(fetchTrendingTopics.rejected, (state, action) => {
        state.topicsLoading = false;
        state.topicsError = action.payload;
      });
  },
});

export const { clearSearchResults } = exploreSlice.actions;

export default exploreSlice.reducer;
