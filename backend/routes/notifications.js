const express = require("express");
const router = express.Router();

const notificationController = require("../controllers/notificationController");
const { isLoggedIn } = require("../middleware");

// All notification routes require login
router.use(isLoggedIn);

// Get all and clear all notifications
router
  .route("/")
  .get(notificationController.getNotifications)
  .delete(notificationController.clearNotifications);

// Mark all as read
router.put("/read-all", notificationController.markAllAsRead);

// Mark one as read
router.put("/:id/read", notificationController.markAsRead);

// Delete one notification
router.delete("/:id", notificationController.deleteNotification);

module.exports = router;
