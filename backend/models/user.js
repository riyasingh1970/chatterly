const mongoose = require("mongoose");
const passportLocalMongooseModule = require("passport-local-mongoose");

const passportLocalMongoose =
  typeof passportLocalMongooseModule === "function"
    ? passportLocalMongooseModule
    : passportLocalMongooseModule.default;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    savedPosts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chatter",
      },
    ],

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    dob: {
      type: Date,
      required: true,
    },

    bio: {
      type: String,
      maxlength: 160,
      default: "",
      trim: true,
    },

    url: {
      type: String,
      default: "",
      trim: true,
    },

    location: {
      type: String,
      default: "",
      trim: true,
    },

    coverImg: {
      url: String,
      filename: String,
    },

    profileImg: {
      url: String,
      filename: String,
    },

    interests: {
      type: [String],
      default: [],
    },

    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    following: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
  },

  {
    timestamps: true,
  },
);

// Passport plugin
userSchema.plugin(passportLocalMongoose);

// Create model
const User = mongoose.model("User", userSchema);

module.exports = User;
