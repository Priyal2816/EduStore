const prisma = require("../config/db");

const getAllChapters = async (req, res) => {
  try {
    const chapters = await prisma.chapter.findMany({
      include: {
        subject: {
          include: {
            class: {
              include: {
                board: true,
              },
            },
          },
        },
        materials: true,
      },
    });

    res.status(200).json({
      success: true,
      chapters,
    });
  } catch (error) {
    console.error("Chapter fetch error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch chapters",
    });
  }
};

const createChapter = async (req, res) => {
  try {
    const { name, chapterNumber, subjectId } = req.body;

    if (
      !name ||
      !name.trim() ||
      chapterNumber === undefined ||
      !subjectId
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, chapterNumber and subjectId are required",
      });
    }

    const number = Number(chapterNumber);
    const subject = Number(subjectId);

    if (!Number.isInteger(number) || number < 1 ||
        !Number.isInteger(subject) || subject < 1) {
      return res.status(400).json({
        success: false,
        message: "chapterNumber and subjectId must be valid positive integers",
      });
    }

    const newChapter = await prisma.chapter.create({
      data: {
        name: name.trim(),
        chapterNumber: number,
        subjectId: subject,
      },
    });

    res.status(201).json({
      success: true,
      message: "Chapter created successfully",
      newChapter,
    });
  } catch (error) {
    console.error("Chapter creation error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create chapter",
    });
  }
};

const updateChapter = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, chapterNumber, subjectId } = req.body;

    if (
      !name ||
      !name.trim() ||
      chapterNumber === undefined ||
      !subjectId
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, chapterNumber and subjectId are required",
      });
    }

    const number = Number(chapterNumber);
    const subject = Number(subjectId);

    if (!Number.isInteger(number) || number < 1 ||
        !Number.isInteger(subject) || subject < 1) {
      return res.status(400).json({
        success: false,
        message: "chapterNumber and subjectId must be valid positive integers",
      });
    }

    const updatedChapter = await prisma.chapter.update({
      where: {
        id: Number(id),
      },
      data: {
        name: name.trim(),
        chapterNumber: number,
        subjectId: subject,
      },
    });

    res.status(200).json({
      success: true,
      message: "Chapter updated successfully",
      updatedChapter,
    });
  } catch (error) {
    console.error("Chapter update error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update chapter",
    });
  }
};

const deleteChapter = async (req, res) => {
  try {
    const { id } = req.params;
    const chapterId = Number(id);

    await prisma.$transaction([
      prisma.material.deleteMany({
        where: {
          chapterId,
        },
      }),
      prisma.chapter.delete({
        where: {
          id: chapterId,
        },
      }),
    ]);

    res.status(200).json({
      success: true,
      message: "Chapter and its material records deleted successfully",
    });
  } catch (error) {
    console.error("Chapter deletion error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete chapter",
    });
  }
};

module.exports = {
  getAllChapters,
  createChapter,
  updateChapter,
  deleteChapter,
};