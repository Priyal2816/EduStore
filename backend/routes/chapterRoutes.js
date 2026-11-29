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

// Chapter APIs
router.get("/", getAllChapters);
router.post("/", createChapter);
router.put("/:id", updateChapter);
router.delete("/:id", deleteChapter);

// Material APIs
router.get("/materials", getAllMaterials);
router.get("/materials/file/:id", protect, getMaterialFile);
router.post("/:chapterId/materials", upload.single("pdf"), uploadMaterial);
router.delete("/materials/:id", deleteMaterial);

module.exports = router;