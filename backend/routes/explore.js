const express = require("express");
const router = express.Router();

const { getTrending } = require("../controllers/exploreController");

const { isLoggedIn } = require("../middleware");

router.get("/trending", isLoggedIn, getTrending);

module.exports = router;
