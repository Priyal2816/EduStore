const express = require("express");
const router = express.Router();

const { createCoupon, applyCoupon } = require("../controllers/couponController");

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

// Admin creates coupons
router.post("/", protect, adminOnly, createCoupon);

// Logged-in user validates/applies coupon
router.post("/apply", protect, applyCoupon);

module.exports = router;