const prisma = require("../config/db");

const getAllClasses = async (req, res) => {
    try {
        const classes = await prisma.class.findMany({
            include: {
                board: true,
            },
        });

        res.status(200).json({
            success: true,
            classes,
        });
    } catch (error) {
        console.error("Class fetch error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch classes",
        });
    }
};

const createClass = async (req, res) => {
    try {
        const { name, boardId } = req.body;

        if(!name || !name.trim() || !boardId) {
            return res.status(400).json({
                success: false,
                message: "Class name and boardId are required",
            });
        }

        const newClass = await prisma.class.create({
            data: {
                name: name.trim(),
                boardId: Number(boardId),
            },
        });

        res.status(201).json({
            success: true,
            message: "Class created successfully",
            newClass,
        });
    } catch (error) {
        console.error("Class creation error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create class",
        });
    }
};

const updateClass = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, boardId } = req.body;

        if(!name || !name.trim() || !boardId) {
            return res.status(400).json({
                success: false,
                message: "Class name and boardId are required",
            });
        }

        const updatedClass = await prisma.class.update({
            where: {
                id: Number(id),
            },
            data: {
                name: name.trim(),
                boardId: Number(boardId),
            },
        });

        res.status(200).json({
            success: true,
            message: "Class updated successfully",
            updatedClass,
        });
    } catch (error) {
        console.error("Class update error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update class",
        });
    }
};

const deleteClass = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedClass = await prisma.class.delete({
            where: {
                id: Number(id),
            },
        });

        res.status(200).json({
            success: true,
            message: "Class deleted successfully",
            deletedClass,
        });
    } catch (error) {
        console.error("Class deletion error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete class",
        });
    }
};



module.exports = { getAllClasses, createClass, updateClass, deleteClass };