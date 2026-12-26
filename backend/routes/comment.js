const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");
const { isLoggedIn, isCommentOwner } = require("../middleware.js");

const {
  updateComment,
  deleteComment,
} = require("../controllers/commentController");

// Update and Delete comment
router
  .route("/:commentId")
  .put(isLoggedIn, wrapAsync(isCommentOwner), wrapAsync(updateComment))
  .delete(isLoggedIn, wrapAsync(isCommentOwner), wrapAsync(deleteComment));

module.exports = router;
