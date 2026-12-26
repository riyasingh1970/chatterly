import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  Heart,
  UserPlus,
  MessageCircle,
  CheckCheck,
  Trash2,
  Bell,
} from "lucide-react";

import API from "../api";

import {
  setNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearNotifications,
  setNotificationLoading,
  setNotificationError,
} from "./notificationSlice";

function Notifications() {
  const dispatch = useDispatch();

  const { notifications, unreadCount, loading, error } = useSelector(
    (state) => state.notifications,
  );

  const [activeTab, setActiveTab] = useState("All");

  // IMAGE URL
  // Profile image URL
  const getImageUrl = (image) => {
    const url = typeof image === "string" ? image : image?.url;

    if (!url) return "/default-avatar.png";

    return url.startsWith("http") ? url : `http://localhost:5000${url}`;
  };

  // FETCH NOTIFICATIONS
  const fetchNotifications = async () => {
    try {
      dispatch(setNotificationLoading(true));
      dispatch(setNotificationError(null));

      const res = await API.get("/notifications");

      console.log("Fetched notifications:", res.data);

      dispatch(
        setNotifications(
          Array.isArray(res.data) ? res.data : res.data.notifications || [],
        ),
      );
    } catch (err) {
      console.error(
        "Notification error:",
        err.response?.status,
        err.response?.data,
      );

      dispatch(
        setNotificationError(
          err.response?.data?.message || "Unable to load notifications.",
        ),
      );
    } finally {
      dispatch(setNotificationLoading(false));
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // MARK ONE AS READ
  const handleRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);

      dispatch(markAsRead(id));
    } catch (err) {
      console.error("Mark read error:", err);
    }
  };

  // MARK ALL AS READ
  const handleReadAll = async () => {
    if (unreadCount === 0) return;

    try {
      await API.put("/notifications/read-all");

      dispatch(markAllAsRead());
    } catch (err) {
      console.error("Mark all read error:", err);
    }
  };

  // DELETE ONE
  const handleDelete = async (id) => {
    try {
      await API.delete(`/notifications/${id}`);

      dispatch(deleteNotification(id));
    } catch (err) {
      console.error("Delete notification error:", err);
    }
  };

  // CLEAR ALL
  const handleClearAll = async () => {
    if (notifications.length === 0) return;

    if (!window.confirm("Are you sure you want to clear all notifications?")) {
      return;
    }

    try {
      await API.delete("/notifications");

      dispatch(clearNotifications());
    } catch (err) {
      console.error("Clear notifications error:", err);
    }
  };

  // NOTIFICATION ICONS
  const notificationIcons = {
    follow: <UserPlus size={22} className="text-green-500" />,
    like: <Heart size={22} className="text-pink-500 fill-pink-500" />,
    comment: <MessageCircle size={22} className="text-blue-500" />,
  };

  // FILTER
  const filteredNotifications =
    activeTab === "All"
      ? notifications
      : notifications.filter((item) => item.sender?.isVerified === true);

  // TIME FORMAT
  const formatTime = (date) => {
    if (!date) return "";

    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);

    if (seconds < 60) return "Just now";

    if (seconds < 3600) {
      return `${Math.floor(seconds / 60)}m ago`;
    }

    if (seconds < 86400) {
      return `${Math.floor(seconds / 3600)}h ago`;
    }

    if (seconds < 604800) {
      return `${Math.floor(seconds / 86400)}d ago`;
    }

    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="min-h-screen border-x border-gray-800 bg-black">
      {/* HEADER */}
      <div className="sticky top-0 z-20 bg-black/90 backdrop-blur-md border-b border-gray-800 p-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-white">Notifications</h1>

            {unreadCount > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                {unreadCount} unread notifications
              </p>
            )}
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handleReadAll}
              disabled={unreadCount === 0}
              title="Mark all as read"
              className="text-blue-500 hover:text-blue-600 disabled:opacity-40"
            >
              <CheckCheck size={21} />
            </button>

            <button
              onClick={handleClearAll}
              disabled={notifications.length === 0}
              title="Clear all notifications"
              className="text-red-500 hover:text-red-600 disabled:opacity-40"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        {/* TABS */}
        <div className="flex mt-4 border-b border-gray-800">
          {["All", "Verified"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-semibold transition ${
                activeTab === tab
                  ? "text-blue-500 border-b-4 border-blue-500"
                  : "text-gray-500 hover:bg-gray-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* LOADING */}
      {loading && (
        <div className="text-center py-16 text-gray-500">
          Loading notifications...
        </div>
      )}

      {/* ERROR */}
      {!loading && error && (
        <div className="text-center py-16 text-red-500">
          {error}

          <button
            onClick={fetchNotifications}
            className="block mx-auto mt-3 text-blue-500"
          >
            Try again
          </button>
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && !error && filteredNotifications.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 px-5 text-gray-500">
          <Bell size={45} className="mb-4 opacity-50" />

          <h2 className="text-lg font-semibold text-gray-200">
            No notifications yet
          </h2>

          <p className="text-sm text-center mt-2">
            When someone follows you, likes or comments on your posts, you'll
            see it here.
          </p>
        </div>
      )}

      {/* NOTIFICATION LIST */}
      {!loading &&
        !error &&
        filteredNotifications.map((item) => (
          <div
            key={item._id}
            className={`group flex gap-3 p-4 border-b border-gray-800 transition ${
              item.isRead ? "bg-black" : "bg-blue-950/20"
            } hover:bg-gray-900`}
          >
            {/* ICON */}
            <div className="pt-1 shrink-0">
              {notificationIcons[item.type] || (
                <Bell size={22} className="text-gray-400" />
              )}
            </div>

            {/* PROFILE IMAGE */}
            <Link
              to={item.sender?.username ? `/${item.sender.username}` : "#"}
              onClick={() => handleRead(item._id)}
              className="shrink-0"
            >
              <img
                src={getImageUrl(item.sender?.profileImg)}
                alt={item.sender?.name || "User"}
                className="w-11 h-11 rounded-full object-cover"
              />
            </Link>

            {/* NOTIFICATION CONTENT */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-x-1">
                <Link
                  to={item.sender?.username ? `/${item.sender.username}` : "#"}
                  onClick={() => handleRead(item._id)}
                  className="font-bold text-white hover:underline"
                >
                  {item.sender?.name || "Unknown user"}
                </Link>

                {item.sender?.isVerified && (
                  <span className="text-blue-500 text-sm">✓</span>
                )}

                <span className="text-gray-500 text-sm">
                  @{item.sender?.username || "unknown"}
                </span>
              </div>

              <p className="text-sm text-gray-300 mt-1">{item.message}</p>

              {/* RELATED POST */}
              {item.post?.content && (
                <div className="mt-2 p-3 rounded-lg border border-gray-700 text-sm text-gray-500">
                  {item.post.content}
                </div>
              )}

              {/* TIME */}
              <p className="text-xs text-gray-400 mt-2">
                {formatTime(item.createdAt)}
              </p>
            </div>

            {/* DELETE BUTTON */}
            <button
              onClick={() => handleDelete(item._id)}
              title="Delete notification"
              className="self-start text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 focus:opacity-100 transition"
            >
              <Trash2 size={17} />
            </button>
          </div>
        ))}
    </div>
  );
}

export default Notifications;
