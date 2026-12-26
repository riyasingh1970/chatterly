import { createSlice } from "@reduxjs/toolkit";

const commentSlice = createSlice({
  name: "comments",

  initialState: {
    commentsByPost: {},
  },

  reducers: {
    setComments: (state, action) => {
      const { postId, comments } = action.payload;
      state.commentsByPost[postId] = comments;
    },

    addComment: (state, action) => {
      const { postId, comment } = action.payload;

      if (!state.commentsByPost[postId]) {
        state.commentsByPost[postId] = [];
      }

      state.commentsByPost[postId].push(comment);
    },

    updateComment: (state, action) => {
      const { postId, comment } = action.payload;

      const comments = state.commentsByPost[postId];

      if (comments) {
        const index = comments.findIndex((c) => c._id === comment._id);

        if (index !== -1) {
          comments[index] = {
            ...comments[index],
            ...comment,
          };
        }
      }
    },

    deleteComment: (state, action) => {
      const { postId, commentId } = action.payload;

      if (state.commentsByPost[postId]) {
        state.commentsByPost[postId] = state.commentsByPost[postId].filter(
          (c) => c._id !== commentId,
        );
      }
    },

    clearComments: (state) => {
      state.commentsByPost = {};
    },
  },
});

export const {
  setComments,
  addComment,
  updateComment,
  deleteComment,
  clearComments,
} = commentSlice.actions;

export default commentSlice.reducer;
