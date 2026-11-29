const prisma = require("../config/db");

const getAllSubjects = async (req, res) => {
  try {
    const subjects = await prisma.subject.findMany({
      include: {
        class: {
          include: {
            board: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      subjects,
    });
  } catch (error) {
    console.error("Subject fetch error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch subjects",
    });
  }
};

const createSubject = async (req, res) => {
  try {
    const { name, classId } = req.body;

    if (!name || !name.trim() || !classId) {
      return res.status(400).json({
        success: false,
        message: "Subject name and classId are required",
      });
    }

    const newSubject = await prisma.subject.create({
      data: {
        name: name.trim(),
        classId: Number(classId),
      },
    });

    res.status(201).json({
      success: true,
      message: "Subject created successfully",
      newSubject,
    });
  } catch (error) {
    console.error("Subject creation error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create subject",
    });
  }
};

const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, classId } = req.body;

    if (!name || !name.trim() || !classId) {
      return res.status(400).json({
        success: false,
        message: "Subject name and classId are required",
      });
    }

    const updatedSubject = await prisma.subject.update({
      where: {
        id: Number(id),
      },
      data: {
        name: name.trim(),
        classId: Number(classId),
      },
    });

    res.status(200).json({
      success: true,
      message: "Subject updated successfully",
      updatedSubject,
    });
  } catch (error) {
    console.error("Subject update error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update subject",
    });
  }
};

const deleteSubject = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedSubject = await prisma.subject.delete({
      where: {
        id: Number(id),
      },
    });

    res.status(200).json({
      success: true,
      message: "Subject deleted successfully",
      deletedSubject,
    });
  } catch (error) {
    console.error("Subject deletion error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete subject",
    });
  }
};

module.exports = { getAllSubjects, createSubject, updateSubject, deleteSubject, };