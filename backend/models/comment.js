const mongoose = require("mongoose");
const Post = require("./chatter");
const User = require("./user");
const commentSchema = new mongoose.Schema({
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Chatter",
    required: true,
  },
  name: {
    type: String,
  },
  username: {
    type: String,
  },
  profileImg: {
    type: String,
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 280,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Comment", commentSchema);
