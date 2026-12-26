const mongoose = require("mongoose");
const Comment = require("./comment");
const user = require("./user");

const chatterSchema = new mongoose.Schema({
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
  },
  media: {
    url: String,
    filename: String,
  },

  likes: {
    type: Number,
    default: 0,
  },

  likedBy: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  ],
  savedPosts: {
    type: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chatter",
      },
    ],
    default: [],
  },
  views: {
    type: Number,
    default: 0,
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

const Chatter = mongoose.model("Chatter", chatterSchema);
module.exports = Chatter;
