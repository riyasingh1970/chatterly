const Chatter = require("../models/chatter");
const Comment = require("../models/comment");
const ExpressError = require("../utils/ExpressError");
const User = require("../models/user");
const { createNotification } = require("./notificationController");
// GET all posts
module.exports.getAllChatters = async (req, res) => {
  const chatters = await Chatter.find()
    .populate("createdBy", "_id")
    .populate("likedBy", "_id name username profileImg");

  res.json(chatters);
};

// CREATE post
module.exports.createChatter = async (req, res) => {
  const { text } = req.body;

  // Validate text or image
  if ((!text || text.trim() === "") && !req.file) {
    throw new ExpressError("Post must have text or an image", 400);
  }

  const chatter = new Chatter({
    name: req.user.name,
    username: req.user.username,
    profileImg: req.user.profileImg,

    content: text?.trim() || "",

    media: req.file
      ? {
          url: req.file.path,
          filename: req.file.filename,
        }
      : undefined,

    createdBy: req.user._id,
  });

  await chatter.save();

  return res.status(201).json(chatter);
};
// UPDATE post
module.exports.updateChatter = async (req, res) => {
  const { content, removeImage } = req.body;

  if (!content || content.trim() === "") {
    throw new ExpressError("Post must have text", 400);
  }

  const update = {
    content: content.trim(),
  };

  // Remove old image
  if (removeImage === "true") {
    update.media = null;
  }

  // Save new Cloudinary image
  if (req.file) {
    update.media = {
      url: req.file.path,
      filename: req.file.filename,
    };
  }

  const updatedChatter = await Chatter.findByIdAndUpdate(
    req.params.id,
    { $set: update },
    { new: true, runValidators: true },
  );

  if (!updatedChatter) {
    throw new ExpressError("Post not found", 404);
  }

  return res.status(200).json(updatedChatter);
};
// DELETE post
module.exports.deleteChatter = async (req, res) => {
  const deletedChatter = await Chatter.findByIdAndDelete(req.params.id);

  if (!deletedChatter) {
    throw new ExpressError("Post not found", 404);
  }

  res.json({
    message: "Post deleted successfully",
  });
};

// GET comments of a post
module.exports.getComments = async (req, res) => {
  const comments = await Comment.find({
    post: req.params.id,
  }).populate("createdBy", "_id");

  res.json(comments);
};

// CREATE comment
module.exports.createComment = async (req, res) => {
  const { content } = req.body;

  if (!content || !content.trim()) {
    throw new ExpressError("Comment cannot be empty", 400);
  }

  const post = await Chatter.findById(req.params.id);

  if (!post) {
    throw new ExpressError("Post not found", 404);
  }

  const comment = new Comment({
    post: post._id,
    name: req.user.name,
    username: req.user.username,
    profileImg: req.user.profileImg,
    createdBy: req.user._id,
    content: content.trim(),
  });

  await comment.save();

  // Create comment notification
  await createNotification({
    recipient: post.createdBy,
    sender: req.user._id,
    type: "comment",
    post: post._id,
  });

  return res.status(201).json(comment);
};

module.exports.toggleLike = async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  const post = await Chatter.findById(id);

  if (!post) {
    throw new ExpressError("Post not found", 404);
  }

  const alreadyLiked = post.likedBy.some((likedUserId) =>
    likedUserId.equals(userId),
  );

  if (alreadyLiked) {
    // Unlike
    post.likedBy.pull(userId);
  } else {
    // Like
    post.likedBy.addToSet(userId);
  }

  post.likes = post.likedBy.length;

  await post.save();

  // Create notification only when liking
  if (!alreadyLiked) {
    await createNotification({
      recipient: post.createdBy,
      sender: userId,
      type: "like",
      post: post._id,
    });
  }

  return res.status(200).json({
    message: alreadyLiked ? "Post unliked" : "Post liked",
    likes: post.likes,
    liked: !alreadyLiked,
  });
};

// GET USERS WHO LIKED A POST
module.exports.getPostLikes = async (req, res) => {
  const post = await Chatter.findById(req.params.id).populate(
    "likedBy",
    "name username profileImg",
  );

  if (!post) {
    throw new ExpressError("Post not found", 404);
  }

  res.status(200).json({
    likes: post.likes,
    likedBy: post.likedBy,
  });
};

module.exports.savePost = async (req, res) => {
  try {
    const { id } = req.params;

    console.log("Logged in user:", req.user._id);
    console.log("Post ID:", id);

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isSaved = user.savedPosts.some((postId) => postId.toString() === id);

    if (isSaved) {
      user.savedPosts.pull(id);
    } else {
      user.savedPosts.addToSet(id);
    }

    await user.save();

    console.log("Updated savedPosts:", user.savedPosts);

    res.status(200).json({
      saved: !isSaved,
      savedPosts: user.savedPosts,
    });
  } catch (err) {
    console.error("Save error:", err);
    res.status(500).json({ message: err.message });
  }
};

// Get all saved posts
module.exports.getSavedPosts = async (req, res) => {
  console.log("Fetching for user:", req.user._id);

  const user = await User.findById(req.user._id).populate({
    path: "savedPosts",
    populate: {
      path: "createdBy",
      select: "name username profileImg",
    },
  });

  console.log("Fetched saved posts:", user?.savedPosts);

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  res.json({
    savedPosts: user.savedPosts,
  });
};
