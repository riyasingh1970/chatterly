const User = require("../models/user");
const mongoose = require("mongoose");

const { createNotification } = require("./notificationController");

// GET ONBOARDING STATUS
module.exports.getOnboardingStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "onboardingCompleted name username profileImg coverImg bio location dob  url  interests",
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      completed: user.onboardingCompleted,
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// UPDATE PROFILE
module.exports.updateProfile = async (req, res) => {
  try {
    const { bio, location, url } = req.body;

    const updateData = {
      bio,
      location,
      url,
    };

    Object.keys(updateData).forEach((key) => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    ).select("-hash -salt");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};
// UPLOAD PROFILE AND COVER IMAGES
const DEFAULT_PROFILE_IMG =
  "https://cdn-icons-png.flaticon.com/512/149/149071.png";

module.exports.uploadImages = async (req, res) => {
  try {
    const updateData = {};

    // Update profile image only if a new image is uploaded
    if (req.files?.profileImg?.[0]) {
      const file = req.files.profileImg[0];

      updateData.profileImg = {
        url: file.path,
        filename: file.filename,
      };
    }

    // Update cover image only if a new image is uploaded
    if (req.files?.coverImg?.[0]) {
      const file = req.files.coverImg[0];

      updateData.coverImg = {
        url: file.path,
        filename: file.filename,
      };
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      },
    ).select("-hash -salt");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile images saved successfully",
      user,
    });
  } catch (error) {
    console.error("Upload images error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};
// SAVE INTERESTS
module.exports.saveInterests = async (req, res) => {
  try {
    const { interests } = req.body;

    if (!Array.isArray(interests)) {
      return res.status(400).json({
        message: "Interests must be an array",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { interests } },
      { new: true },
    ).select("-hash -salt");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      message: "Interests saved successfully",
      interests: user.interests,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

// GET SUGGESTED USERS
module.exports.getSuggestions = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);

    if (!currentUser) {
      return res.status(404).json({
        message: "Current user not found",
      });
    }

    const users = await User.find({
      _id: {
        $ne: req.user._id,
        $nin: currentUser.following || [],
      },
    })
      .select("name username profileImg bio")
      .limit(10);

    console.log("Suggestions for:", currentUser.username);
    console.log("Suggested users:", users.length);

    return res.status(200).json(users);
  } catch (error) {
    console.error("Get suggestions error:", error);

    return res.status(500).json({
      message: error.message,
    });
  }
};

// FOLLOW USER + CREATE NOTIFICATION
module.exports.followUser = async (req, res) => {
  try {
    const targetId = req.params.id;
    const currentUserId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    if (String(targetId) === String(currentUserId)) {
      return res.status(400).json({
        message: "You cannot follow yourself",
      });
    }

    const targetUser = await User.findById(targetId);

    if (!targetUser) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Add target to current user's following
    const result = await User.updateOne(
      {
        _id: currentUserId,
        following: { $ne: targetId },
      },
      {
        $addToSet: { following: targetId },
      },
    );

    // Prevent duplicate notifications
    if (result.modifiedCount === 0) {
      return res.status(200).json({
        message: "Already following this user",
        isFollowing: true,
      });
    }

    // Add current user to target's followers
    await User.findByIdAndUpdate(targetId, {
      $addToSet: { followers: currentUserId },
    });

    // CREATE FOLLOW NOTIFICATION
    await createNotification({
      recipient: targetId,
      sender: currentUserId,
      type: "follow",
    });

    return res.status(200).json({
      message: "User followed successfully",
      isFollowing: true,
    });
  } catch (error) {
    console.error("Follow error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// UNFOLLOW USER
module.exports.unfollowUser = async (req, res) => {
  try {
    const targetId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(targetId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { following: targetId },
    });

    await User.findByIdAndUpdate(targetId, {
      $pull: { followers: req.user._id },
    });

    res.json({
      message: "User unfollowed successfully",
      isFollowing: false,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// COMPLETE ONBOARDING
module.exports.completeOnboarding = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { onboardingCompleted: true },
      { new: true },
    ).select("-hash -salt");

    res.json({
      message: "Welcome to Chatterly!",
      completed: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
