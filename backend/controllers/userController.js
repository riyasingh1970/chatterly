const User = require("../models/user");
const Chatter = require("../models/chatter");

// SIGNUP
module.exports.signup = async (req, res) => {
  const { name, username, email, password, birthDate } = req.body;

  // Check required fields
  if (!name || !username || !email || !password || !birthDate) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }

  // Check existing username
  const existingUser = await User.findOne({ username });

  if (existingUser) {
    return res.status(409).json({
      message: "This username is unavailable. Please choose another.",
    });
  }

  // Validate date of birth
  const dob = new Date(birthDate + "T00:00:00");

  if (isNaN(dob.getTime()) || dob > new Date()) {
    return res.status(400).json({
      message: "Invalid date of birth",
    });
  }

  // Check minimum age (13 years)
  const today = new Date();

  const minAgeDate = new Date(
    today.getFullYear() - 13,
    today.getMonth(),
    today.getDate(),
  );

  if (dob > minAgeDate) {
    return res.status(400).json({
      message: "You must be at least 13 years old",
    });
  }

  // Create user
  const newUser = new User({
    name,
    username,
    email,
    dob: birthDate,
  });

  // Register user with Passport Local Mongoose
  const registeredUser = await User.register(newUser, password);

  // Automatically login after signup
  await new Promise((resolve, reject) => {
    req.logIn(registeredUser, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });

  return res.status(201).json({
    message: "Account created and logged in successfully!",
    user: {
      name: registeredUser.name,
      username: registeredUser.username,
      email: registeredUser.email,
      profileImg: registeredUser.profileImg,
    },
  });
};

// LOGIN
module.exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      message: "Username and password are required",
    });
  }

  // Check username
  const existingUser = await User.findOne({ username });

  if (!existingUser) {
    return res.status(401).json({
      message: "Invalid username or password",
    });
  }

  // Authenticate username and password
  const authenticate = User.authenticate();

  const user = await new Promise((resolve, reject) => {
    authenticate(username, password, (err, user) => {
      if (err) reject(err);
      else resolve(user);
    });
  });

  if (!user) {
    return res.status(401).json({
      message: "Invalid username or password",
    });
  }

  // Create Passport session
  await new Promise((resolve, reject) => {
    req.logIn(user, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });

  return res.status(200).json({
    user: {
      _id: req.user._id,
      name: req.user.name,
      username: req.user.username,
      email: req.user.email,
      profileImg: req.user.profileImg,
      coverImg: req.user.coverImg,
    },
  });
};

// LOGOUT
module.exports.logout = async (req, res, next) => {
  try {
    await new Promise((resolve, reject) => {
      req.logout((err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    if (req.session) {
      await new Promise((resolve, reject) => {
        req.session.destroy((err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }

    res.clearCookie("connect.sid", {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
    });

    return res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (err) {
    next(err);
  }
};
module.exports.getUserProfile = async (req, res) => {
  try {
    const { username } = req.params;
    const user = await User.findOne({ username })
      .select("-hash -salt")
      .populate("followers", "name username profileImg bio")
      .populate("following", "name username profileImg bio");

    console.log("Found user:", user);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Current logged-in user's following list
    const currentUser = await User.findById(req.user._id).select("following");

    const followingIds = currentUser.following.map((id) => id.toString());

    // Add isFollowing to followers
    const followersList = user.followers.map((follower) => ({
      ...follower.toObject(),
      isFollowing: followingIds.includes(follower._id.toString()),
    }));

    // Add isFollowing to following
    const followingList = user.following.map((followingUser) => ({
      ...followingUser.toObject(),
      isFollowing: followingIds.includes(followingUser._id.toString()),
    }));

    res.json({
      user: {
        ...user.toObject(),
        followers: followersList,
        following: followingList,
        isFollowing: followingIds.includes(user._id.toString()),
      },
      posts: await Chatter.find({
        createdBy: user._id,
      }).sort({ createdAt: -1 }),
    });
  } catch (error) {
    console.error("Profile error:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

// SAVE OR SKIP INTERESTS
module.exports.saveInterests = async (req, res) => {
  try {
    const { interests } = req.body;

    // Validate interests
    if (!Array.isArray(interests)) {
      return res.status(400).json({
        message: "Interests must be an array",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $set: {
          interests,
        },
      },
      { new: true },
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: interests.length
        ? "Interests saved successfully"
        : "Interests skipped successfully",
      interests: user.interests,
    });
  } catch (err) {
    console.error("Save interests error:", err);

    return res.status(500).json({
      message: "Unable to save interests",
    });
  }
};
