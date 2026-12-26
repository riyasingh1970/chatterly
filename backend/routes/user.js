const express = require("express");
const router = express.Router();

const wrapAsync = require("../utils/wrapAsync");

const {
  signup,
  login,
  logout,
  getUserProfile,
} = require("../controllers/userController");

// Signup route
router.post("/signup", wrapAsync(signup));

// Login route
router.post("/login", wrapAsync(login));

// Logout route
router.post("/logout", wrapAsync(logout));

router.get("/:username", wrapAsync(getUserProfile));
module.exports = router;
