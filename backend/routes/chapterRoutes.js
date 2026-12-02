const express = require("express");
const router = express.Router();

const {
  getAllChapters,
  createChapter,
  updateChapter,
  deleteChapter,
} = require("../controllers/chapterController");

const {
  getAllMaterials,
  uploadMaterial,
  deleteMaterial,
  getMaterialFile,
} = require("../controllers/materialController");

const protect = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");
const adminOnly = require("../middleware/adminMiddleware");

// Chapter APIs
router.get("/", getAllChapters);
router.post("/", protect, adminOnly, createChapter);
router.put("/:id", protect, adminOnly, updateChapter);
router.delete("/:id", protect, adminOnly, deleteChapter);

// Material APIs
router.get("/materials", getAllMaterials);
router.get("/materials/file/:id", protect, getMaterialFile);
router.post("/:chapterId/materials", protect, adminOnly, upload.single("pdf"), uploadMaterial);
router.delete("/materials/:id", protect, adminOnly, deleteMaterial);

module.exports = router;