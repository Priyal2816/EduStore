const express = require("express");
const cors = require("cors");
require("dotenv").config();

const boardRoutes = require("./routes/boardRoutes");
const classRoutes = require("./routes/classRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const chapterRoutes = require("./routes/chapterRoutes");
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const accessRoutes = require("./routes/accessRoutes");
const entitlementRoutes = require("./routes/entitlementRoutes");
const couponRoutes = require("./routes/couponRoutes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());


// Test route
app.get("/", (req, res) => {
  res.send("EduStore Backend is running!");
});

app.use("/api/boards", boardRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/chapters", chapterRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/access", accessRoutes);
app.use("/api/entitlements", entitlementRoutes);
app.use("/api/coupons", couponRoutes);

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
