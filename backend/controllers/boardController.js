const prisma = require("../config/db");

const getAllBoards = async (req, res) => {
    try {
        const boards = await prisma.board.findMany();

        res.status(200).json({
            success: true,
            boards,
        });
    } catch (error) {
        console.error("Board fetch error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch boards",
        });
    }
};

const createBoard = async (req, res) => {
    try {
        const { name } = req.body;

        if(!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Board name is required",
            });
        }

        const board = await prisma.board.create({
            data: {
                name: name.trim(),
            },
        });

        res.status(201).json({
            success: true,
            message: "Board created successfully",
            board,
        });
    } catch (error) {
        console.error("Board creation error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create board",
        });
    }
};

const updateBoard = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Board name is required",
      });
    }

    const board = await prisma.board.update({
      where: {
        id: Number(id),
      },
      data: {
        name: name.trim(),
      },
    });

    res.status(200).json({
      success: true,
      message: "Board updated successfully",
      board,
    });
  } catch (error) {
    console.error("Board update error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update board",
    });
  }
};

const deleteBoard = async (req, res) => {
  try {
    const { id } = req.params;

    const board = await prisma.board.delete({
      where: {
        id: Number(id),
      },
    });

    res.status(200).json({
      success: true,
      message: "Board deleted successfully",
      board,
    });
  } catch (error) {
    console.error("Board deletion error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete board",
    });
  }
};

module.exports = { getAllBoards, createBoard, updateBoard, deleteBoard };