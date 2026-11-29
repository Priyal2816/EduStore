const prisma = require("../config/db");

// GRANT ACCESS
const grantAccess = async (req, res) => {
  try {
    const { userId, productId, expiryDate } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({
        success: false,
        message: "User ID and Product ID are required",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: Number(userId) },
    });

    const product = await prisma.product.findUnique({
      where: { id: Number(productId) },
    });

    if (!user || !product) {
      return res.status(404).json({
        success: false,
        message: "User or Product not found",
      });
    }

    const entitlement = await prisma.entitlement.create({
      data: {
        userId: Number(userId),
        productId: Number(productId),
        startDate: new Date(),
        expiryDate: expiryDate ? new Date(expiryDate) : null,
        isActive: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Access granted successfully",
      entitlement,
    });
  } catch (error) {
    console.error("Grant access error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to grant access",
    });
  }
};

// REVOKE ACCESS
const revokeAccess = async (req, res) => {
  try {
    const entitlementId = Number(req.params.id);

    if (!Number.isInteger(entitlementId) || entitlementId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid entitlement ID",
      });
    }

    const entitlement = await prisma.entitlement.findUnique({
      where: { id: entitlementId },
    });

    if (!entitlement) {
      return res.status(404).json({
        success: false,
        message: "Entitlement not found",
      });
    }

    const updatedEntitlement = await prisma.entitlement.update({
      where: { id: entitlementId },
      data: { isActive: false },
    });

    res.status(200).json({
      success: true,
      message: "Access revoked successfully",
      entitlement: updatedEntitlement,
    });
  } catch (error) {
    console.error("Revoke access error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to revoke access",
    });
  }
};

// GRANT / EXTEND CLASS PASS
const grantClassPass = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({
        success: false,
        message: "User ID and Product ID are required",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: Number(userId) },
    });

    const product = await prisma.product.findUnique({
      where: { id: Number(productId) },
    });

    if (!user || !product) {
      return res.status(404).json({
        success: false,
        message: "User or Product not found",
      });
    }

    if (
      !["CLASS_PASS_MONTHLY", "CLASS_PASS_YEARLY"].includes(product.type)
    ) {
      return res.status(400).json({
        success: false,
        message: "Product is not a monthly or yearly class pass",
      });
    }

    if (!product.classId) {
      return res.status(400).json({
        success: false,
        message: "Class pass must be linked to a class",
      });
    }

    const now = new Date();

    // Find existing active pass of the same type and class
    const existingPasses = await prisma.entitlement.findMany({
      where: {
        userId: Number(userId),
        isActive: true,
        expiryDate: { gt: now },
      },
      include: {
        product: true,
      },
    });

    const matchingPasses = existingPasses.filter((item) => {
      return (
        item.product.type === product.type &&
        item.product.classId === product.classId
      );
    });

    // Use the furthest future expiry date, if available
    let startFrom = now;

    matchingPasses.forEach((item) => {
      if (item.expiryDate && item.expiryDate > startFrom) {
        startFrom = item.expiryDate;
      }
    });

    const durationDays =
      product.type === "CLASS_PASS_MONTHLY" ? 30 : 365;

    const expiryDate = new Date(startFrom);
    expiryDate.setDate(expiryDate.getDate() + durationDays);

    const entitlement = await prisma.entitlement.create({
      data: {
        userId: Number(userId),
        productId: Number(productId),
        startDate: now,
        expiryDate,
        isActive: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Class pass activated or extended successfully",
      durationDays,
      entitlement,
    });
  } catch (error) {
    console.error("Class pass error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to activate or extend class pass",
    });
  }
};

module.exports = {
  grantAccess,
  revokeAccess,
  grantClassPass,
};