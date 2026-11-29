const prisma = require("../config/db");
const path = require("path");
const fs = require("fs");

// GET All Materials
const getAllMaterials = async (req, res) => {
  try {
    const materials = await prisma.material.findMany({
      include: {
        chapter: {
          include: {
            subject: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      materials,
    });
  } catch (error) {
    console.error("Material fetch error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch materials",
    });
  }
};

// UPLOAD PDF
const uploadMaterial = async (req, res) => {
  try {
    const { chapterId } = req.params;
    const { isSample } = req.body;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "PDF file is required",
      });
    }

    const material = await prisma.material.create({
      data: {
        fileName: req.file.originalname,
        fileUrl: `/uploads/${req.file.filename}`,
        isSample: isSample === "true",
        chapterId: Number(chapterId),
      },
    });

    res.status(201).json({
      success: true,
      message: "PDF uploaded successfully",
      material,
    });
  } catch (error) {
    console.error("Material upload error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upload material",
    });
  }
};

// DELETE Material Record
const deleteMaterial = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedMaterial = await prisma.material.delete({
      where: {
        id: Number(id),
      },
    });

    res.status(200).json({
      success: true,
      message: "Material record deleted successfully",
      deletedMaterial,
    });
  } catch (error) {
    console.error("Material deletion error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete material",
    });
  }
};

// GET PDF FILE WITH ACCESS CHECK
const getMaterialFile = async (req, res) => {
  try {
    const materialId = Number(req.params.id);
    const userId = req.user.id;

    const material = await prisma.material.findUnique({
      where: { id: materialId },
      include: {
        chapter: {
          include: {
            subject: true,
          },
        },
      },
    });

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Material not found",
      });
    }

    if (!material.isSample) {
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

      const chapter = material.chapter;

      const hasAccess = entitlements.some((item) => {
        const product = item.product;

        return (
          (product.type === "CHAPTER" &&
            product.chapterId === chapter.id) ||
          (product.type === "SUBJECT_PACK" &&
            product.subjectId === chapter.subjectId) ||
          (["CLASS_PASS_MONTHLY", "CLASS_PASS_YEARLY", "LIFETIME_BUNDLE"].includes(
            product.type
          ) &&
            product.classId === chapter.subject.classId)
        );
      });

      if (!hasAccess) {
        return res.status(403).json({
          success: false,
          message: "You do not have access to this PDF",
        });
      }
    }

    const filePath = path.resolve("uploads", path.basename(material.fileUrl));

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "PDF file not found",
      });
    }

    res.sendFile(filePath);
  } catch (error) {
    console.error("Material file access error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to serve PDF",
    });
  }
};

module.exports = {
  getAllMaterials,
  uploadMaterial,
  deleteMaterial,
  getMaterialFile,
};