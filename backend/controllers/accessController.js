const prisma = require("../config/db");

// CHECK STUDENT ACCESS TO A CHAPTER
const checkChapterAccess = async (req, res) => {
  try {
    const chapterId = Number(req.params.chapterId);
    const userId = req.user.id;

    if (!Number.isInteger(chapterId) || chapterId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid chapter ID",
      });
    }

    // Fetch chapter with its subject and class details
    const chapter = await prisma.chapter.findUnique({
      where: { id: chapterId },
      include: {
        subject: {
          include: {
            class: true,
          },
        },
        materials: true,
      },
    });

    if (!chapter) {
      return res.status(404).json({
        success: false,
        message: "Chapter not found",
      });
    }

    // Fetch user's active entitlements
    const entitlements = await prisma.entitlement.findMany({
      where: {
        userId,
        isActive: true,
        OR: [
          { expiryDate: null },
          { expiryDate: { gt: new Date() } },
        ],
      },
      include: {
        product: true,
      },
    });

    // Check if any entitlement grants access to this chapter
    const hasPurchasedAccess = entitlements.some((entitlement) => {
      const product = entitlement.product;

      // Individual chapter access
      if (
        product.type === "CHAPTER" &&
        product.chapterId === chapter.id
      ) {
        return true;
      }

      // Subject pack access
      if (
        product.type === "SUBJECT_PACK" &&
        product.subjectId === chapter.subjectId
      ) {
        return true;
      }

      // Monthly, yearly or lifetime class access
      if (
        ["CLASS_PASS_MONTHLY", "CLASS_PASS_YEARLY", "LIFETIME_BUNDLE"].includes(
          product.type
        ) &&
        product.classId === chapter.subject.classId
      ) {
        return true;
      }

      return false;
    });

    // Only sample materials are available without purchase
    const sampleMaterials = chapter.materials.filter(
      (material) => material.isSample
    );

    const fullMaterials = chapter.materials.filter(
      (material) => !material.isSample
    );

    res.status(200).json({
      success: true,
      chapter: {
        id: chapter.id,
        name: chapter.name,
        chapterNumber: chapter.chapterNumber,
      },
      hasAccess: hasPurchasedAccess,
      message: hasPurchasedAccess
        ? "Full chapter access granted"
        : "Sample access only",
      materials: hasPurchasedAccess
        ? chapter.materials
        : sampleMaterials,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to check chapter access",
    });
  }
};

module.exports = {
  checkChapterAccess,
};