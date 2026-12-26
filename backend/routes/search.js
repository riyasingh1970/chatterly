const express = require("express");
const router = express.Router();

const { searchExplore } = require("../controllers/searchController");
const { isLoggedIn } = require("../middleware");

router.get("/", isLoggedIn, searchExplore);

module.exports = router;
