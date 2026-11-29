
const express = require("express");
const router = express.Router();

const {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductPrice,
  getProductPrices,
  updateProductPrice,
} = require("../controllers/productController");

// Product routes
router.get("/", getAllProducts);
router.post("/", createProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

// Price routes
router.post("/:id/prices", addProductPrice);
router.get("/:id/prices", getProductPrices);
router.put("/prices/:priceId", updateProductPrice);

module.exports = router;
