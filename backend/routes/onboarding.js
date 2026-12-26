const express = require("express");
const router = express.Router();

const onboardingController = require("../controllers/onboardingController");
const { isLoggedIn } = require("../middleware");
const { upload } = require("../cloudConfig");

// Protect all onboarding routes
router.use(isLoggedIn);

// Get onboarding status
router.get("/status", onboardingController.getOnboardingStatus);

// Update profile
router.put("/profile", onboardingController.updateProfile);

// Upload profile and cover images to Cloudinary
router.put(
  "/images",
  upload.fields([
    { name: "profileImg", maxCount: 1 },
    { name: "coverImg", maxCount: 1 },
  ]),
  onboardingController.uploadImages,
);

// Save interests
router.put("/interests", onboardingController.saveInterests);

// Get suggested users
router.get("/suggestions", onboardingController.getSuggestions);

// Follow and unfollow
router
  .route("/follow/:id")
  .post(onboardingController.followUser)
  .delete(onboardingController.unfollowUser);

// Complete onboarding
router.put("/complete", onboardingController.completeOnboarding);

module.exports = router;
