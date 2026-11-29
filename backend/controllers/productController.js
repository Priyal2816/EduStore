
const prisma = require("../config/db");

// GET ALL PRODUCTS
const getAllProducts = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        prices: true,
        chapter: true,
        subject: true,
        class: true,
      },
    });

    res.status(200).json({
      success: true,
      products,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

// CREATE PRODUCT
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      type,
      chapterId,
      subjectId,
      classId,
      amountPaise,
      gstRate,
    } = req.body;

    if (!name || !type || amountPaise === undefined) {
      return res.status(400).json({
        success: false,
        message: "Name, type and amountPaise are required",
      });
    }

    if (!Number.isInteger(amountPaise) || amountPaise < 0) {
      return res.status(400).json({
        success: false,
        message: "amountPaise must be a valid non-negative integer",
      });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        type,
        chapterId: chapterId || null,
        subjectId: subjectId || null,
        classId: classId || null,
        prices: {
          create: {
            amountPaise,
            gstRate: gstRate ?? 18,
          },
        },
      },
      include: {
        prices: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to create product",
    });
  }
};

// UPDATE PRODUCT
const updateProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const {
      name,
      description,
      type,
      chapterId,
      subjectId,
      classId,
      isActive,
    } = req.body;

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(type !== undefined && { type }),
        ...(chapterId !== undefined && { chapterId }),
        ...(subjectId !== undefined && { subjectId }),
        ...(classId !== undefined && { classId }),
        ...(isActive !== undefined && { isActive }),
      },
      include: {
        prices: true,
      },
    });

    res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

// DELETE PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    await prisma.$transaction([
      prisma.price.deleteMany({
        where: { productId: id },
      }),
      prisma.product.delete({
        where: { id },
      }),
    ]);

    res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};

// ADD PRICE TO PRODUCT
const addProductPrice = async (req, res) => {
  try {
    const productId = Number(req.params.id);
    const { amountPaise, gstRate } = req.body;

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    if (!Number.isInteger(amountPaise) || amountPaise < 0) {
      return res.status(400).json({
        success: false,
        message: "Valid amountPaise is required",
      });
    }

    if (
      gstRate !== undefined &&
      (!Number.isInteger(gstRate) || gstRate < 0 || gstRate > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "gstRate must be between 0 and 100",
      });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const price = await prisma.price.create({
      data: {
        productId,
        amountPaise,
        gstRate: gstRate ?? 18,
      },
    });

    res.status(201).json({
      success: true,
      message: "Price added successfully",
      price,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to add price",
    });
  }
};

// GET PRODUCT PRICES
const getProductPrices = async (req, res) => {
  try {
    const productId = Number(req.params.id);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    const prices = await prisma.price.findMany({
      where: { productId },
      orderBy: { createdAt: "desc" },
    });

    res.status(200).json({
      success: true,
      prices,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch prices",
    });
  }
};

// UPDATE PRODUCT PRICE
const updateProductPrice = async (req, res) => {
  try {
    const priceId = Number(req.params.priceId);
    const { amountPaise, gstRate, isActive } = req.body;

    if (!Number.isInteger(priceId) || priceId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid price ID",
      });
    }

    if (
      amountPaise !== undefined &&
      (!Number.isInteger(amountPaise) || amountPaise < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "amountPaise must be a valid non-negative integer",
      });
    }

    if (
      gstRate !== undefined &&
      (!Number.isInteger(gstRate) || gstRate < 0 || gstRate > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "gstRate must be between 0 and 100",
      });
    }

    const price = await prisma.price.update({
      where: { id: priceId },
      data: {
        ...(amountPaise !== undefined && { amountPaise }),
        ...(gstRate !== undefined && { gstRate }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    res.status(200).json({
      success: true,
      message: "Price updated successfully",
      price,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Failed to update price",
    });
  }
};

module.exports = {
  getAllProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductPrice,
  getProductPrices,
  updateProductPrice,
};
