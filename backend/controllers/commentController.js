const Comment = require("../models/comment");
const ExpressError = require("../utils/ExpressError");

// Update comment
module.exports.updateComment = async (req, res) => {
  const { content } = req.body;

  if (!content || !content.trim()) {
    throw new ExpressError("Comment cannot be empty", 400);
  }

  // isCommentOwner middleware has already found and authorized the comment
  const comment = req.comment;

  comment.content = content.trim();
  await comment.save();

  res.json(comment);
};

// Delete comment
module.exports.deleteComment = async (req, res) => {
  // isCommentOwner middleware has already verified ownership
  await req.comment.deleteOne();

  res.status(200).json({
    message: "Comment deleted successfully",
  });
};
