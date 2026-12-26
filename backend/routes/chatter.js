const express = require("express");
const router = express.Router();

const { upload } = require("../cloudConfig");
const { isLoggedIn, isOwner } = require("../middleware");
const wrapAsync = require("../utils/wrapAsync");

const {
  getAllChatters,
  createChatter,
  updateChatter,
  deleteChatter,
  getComments,
  createComment,
  toggleLike,
  getPostLikes,
  savePost,
  getSavedPosts,
} = require("../controllers/chatterController");

// Get all posts and create a post
router
  .route("/")
  .get(wrapAsync(getAllChatters))
  .post(isLoggedIn, upload.single("image"), wrapAsync(createChatter));

// Get saved posts
router.get("/saved", isLoggedIn, wrapAsync(getSavedPosts));

// Update post
router.put(
  "/:id",
  isLoggedIn,
  isOwner,
  upload.single("image"),
  wrapAsync(updateChatter),
);

// Delete post
router.delete("/:id", isLoggedIn, isOwner, wrapAsync(deleteChatter));

// Comments
router.get("/:id/comments", isLoggedIn, wrapAsync(getComments));
router.post("/:id/comments", isLoggedIn, wrapAsync(createComment));

// Likes
router.post("/:id/like", isLoggedIn, wrapAsync(toggleLike));
router.get("/:id/likes", isLoggedIn, wrapAsync(getPostLikes));

// Save post
router.post("/:id/save", isLoggedIn, wrapAsync(savePost));

module.exports = router;
