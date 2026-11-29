const express = require("express");
const router = express.Router();

const { checkChapterAccess } = require("../controllers/accessController");
const protect = require("../middleware/authMiddleware");

// Student must be logged in
router.get("/chapter/:chapterId", protect, checkChapterAccess);

module.exports = router;