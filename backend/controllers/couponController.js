const prisma = require("../config/db");

// CREATE COUPON (ADMIN)
const createCoupon = async (req, res) => {
  try {
    const { code, discountType, discount, expiryDate, usageLimit } = req.body;

    if (!code || !discountType || discount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Code, discountType and discount are required",
      });
    }

    if (!["FLAT", "PERCENTAGE"].includes(discountType)) {
      return res.status(400).json({
        success: false,
        message: "Discount type must be FLAT or PERCENTAGE",
      });
    }

    if (discountType === "PERCENTAGE" && (discount <= 0 || discount > 100)) {
      return res.status(400).json({
        success: false,
        message: "Percentage must be between 1 and 100",
      });
    }

    if (discountType === "FLAT" && discount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Flat discount must be greater than zero",
      });
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: code.trim().toUpperCase(),
        discountType,
        discount: Number(discount),
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        usageLimit: usageLimit ? Number(usageLimit) : null,
      },
    });

    res.status(201).json({
      success: true,
      message: "Coupon created successfully",
      coupon,
    });
  } catch (error) {
    console.error("Coupon creation error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create coupon",
    });
  }
};

// APPLY / VALIDATE COUPON
const applyCoupon = async (req, res) => {
  try {
    const { code, subtotalPaise } = req.body;

    if (!code || subtotalPaise === undefined) {
      return res.status(400).json({
        success: false,
        message: "Coupon code and subtotalPaise are required",
      });
    }

    const subtotal = Number(subtotalPaise);

    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) {
      return res.status(400).json({
        success: false,
        message: "Subtotal must be a valid positive amount in paise",
      });
    }

    const coupon = await prisma.coupon.findUnique({
      where: {
        code: code.trim().toUpperCase(),
      },
    });

    if (!coupon || !coupon.isActive) {
      return res.status(404).json({
        success: false,
        message: "Coupon not found or inactive",
      });
    }

    if (coupon.expiryDate && coupon.expiryDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Coupon has expired",
      });
    }

    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({
        success: false,
        message: "Coupon usage limit reached",
      });
    }

    let discountPaise = 0;

    if (coupon.discountType === "PERCENTAGE") {
      discountPaise = Math.floor(subtotal * coupon.discount / 100);
    } else {
      discountPaise = coupon.discount;
    }

    // Discount cannot exceed the subtotal
    discountPaise = Math.min(discountPaise, subtotal);

    res.status(200).json({
      success: true,
      message: "Coupon applied successfully",
      code: coupon.code,
      discountPaise,
      finalAmountPaise: subtotal - discountPaise,
    });
  } catch (error) {
    console.error("Coupon apply error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to apply coupon",
    });
  }
};

module.exports = {
  createCoupon,
  applyCoupon,
};