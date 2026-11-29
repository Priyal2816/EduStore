const express = require("express");
const router = express.Router();

const { getAllBoards, createBoard, updateBoard, deleteBoard } = require("../controllers/boardController");

router.get("/", getAllBoards);
router.post("/", createBoard);
router.put("/:id", updateBoard);
router.delete("/:id", deleteBoard);

module.exports = router;