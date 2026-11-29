const express = require("express");
const router = express.Router();

const {
  grantAccess,
  revokeAccess,
  grantClassPass,
} = require("../controllers/entitlementController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// Admin-only routes
router.post("/grant", protect, adminOnly, grantAccess);
router.put("/revoke/:id", protect, adminOnly, revokeAccess);

// Monthly / Yearly Class Pass
router.post("/class-pass", protect, adminOnly, grantClassPass);

module.exports = router;