import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

const notificationSlice = createSlice({
  name: "notifications",
  initialState,

  reducers: {
    setNotifications: (state, action) => {
      state.notifications = action.payload || [];
      state.unreadCount = state.notifications.filter(
        (item) => !item.isRead,
      ).length;
    },

    addNotification: (state, action) => {
      state.notifications.unshift(action.payload);

      if (!action.payload.isRead) {
        state.unreadCount += 1;
      }
    },

    markAsRead: (state, action) => {
      const notification = state.notifications.find(
        (item) => item._id === action.payload,
      );

      if (notification && !notification.isRead) {
        notification.isRead = true;
        state.unreadCount = Math.max(0, state.unreadCount - 1);
      }
    },

    markAllAsRead: (state) => {
      state.notifications.forEach((item) => {
        item.isRead = true;
      });

      state.unreadCount = 0;
    },

    deleteNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        (item) => item._id !== action.payload,
      );

      state.unreadCount = state.notifications.filter(
        (item) => !item.isRead,
      ).length;
    },

    clearNotifications: (state) => {
      state.notifications = [];
      state.unreadCount = 0;
      state.loading = false;
      state.error = null;
    },

    setNotificationLoading: (state, action) => {
      state.loading = action.payload;
    },

    setNotificationError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  setNotifications,
  addNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearNotifications,
  setNotificationLoading,
  setNotificationError,
} = notificationSlice.actions;

export default notificationSlice.reducer;
