const Notification = require("../models/notification");

// CREATE NOTIFICATION
module.exports.createNotification = async ({
  recipient,
  sender,
  type,
  post = null,
}) => {
  try {
    if (!recipient || !sender) return null;

    if (recipient.toString() === sender.toString()) {
      return null;
    }

    const messages = {
      follow: "started following you.",
      like: "liked your post.",
      comment: "commented on your post.",
    };

    if (!messages[type]) return null;

    const notification = await Notification.create({
      recipient,
      sender,
      type,
      post,
      message: messages[type],
    });

    return notification;
  } catch (error) {
    console.error("Create notification error:", error);
    return null;
  }
};

// GET NOTIFICATIONS
module.exports.getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      recipient: req.user._id,
    })
      .populate("sender", "name username profileImg isVerified")
      .populate("post", "content media")
      .sort({ createdAt: -1 });

    res.status(200).json(notifications);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch notifications",
    });
  }
};

// MARK ONE AS READ
module.exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.user._id,
      },
      { isRead: true },
      { new: true },
    );

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    res.json({
      message: "Notification marked as read",
      notification,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update notification",
    });
  }
};

// MARK ALL AS READ
module.exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        recipient: req.user._id,
        isRead: false,
      },
      { isRead: true },
    );

    res.json({
      message: "All notifications marked as read",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update notifications",
    });
  }
};

// DELETE ONE
module.exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user._id,
    });

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    res.json({
      message: "Notification deleted",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete notification",
    });
  }
};

// CLEAR ALL
module.exports.clearNotifications = async (req, res) => {
  try {
    await Notification.deleteMany({
      recipient: req.user._id,
    });

    res.json({
      message: "All notifications cleared",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to clear notifications",
    });
  }
};
