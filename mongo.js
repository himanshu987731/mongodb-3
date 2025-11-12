/**
 * 🧠 E-commerce Catalog with Nested Document Structure in MongoDB
 *
 * 👉 Steps to Run:
 * 1. Run the following commands:
 *      npm init -y
 *      npm install express mongoose
 * 2. Make sure MongoDB is running locally (or use your MongoDB Atlas connection string).
 * 3. Start the server:
 *      node server.js
 * 4. Open Postman or browser and test:
 *      - GET /products → Get all products
 *      - GET /products/category/:category → Filter products by category
 *      - GET /products/variants/:color → Get products with specific variant color
 */

const express = require("express");
const mongoose = require("mongoose");
const app = express();

app.use(express.json());

// ✅ MongoDB connection
mongoose
  .connect("mongodb://localhost:27017/ecommerce_catalog", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => console.log("❌ MongoDB connection error:", err));

// ✅ Define Schema with nested variants
const variantSchema = new mongoose.Schema({
  color: String,
  size: String,
  stock: Number,
});

const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  variants: [variantSchema], // nested array of documents
});

const Product = mongoose.model("Product", productSchema);

// ✅ Insert sample data (only once)
app.get("/insert-sample", async (req, res) => {
  try {
    await Product.deleteMany(); // Clear old data

    const sampleProducts = [
      {
        name: "T-Shirt",
        price: 499,
        category: "Clothing",
        variants: [
          { color: "Red", size: "M", stock: 50 },
          { color: "Blue", size: "L", stock: 30 },
        ],
      },
      {
        name: "Running Shoes",
        price: 1999,
        category: "Footwear",
        variants: [
          { color: "Black", size: "9", stock: 20 },
          { color: "White", size: "8", stock: 15 },
        ],
      },
      {
        name: "Smart Watch",
        price: 4999,
        category: "Electronics",
        variants: [
          { color: "Silver", size: "Standard", stock: 25 },
          { color: "Black", size: "Standard", stock: 10 },
        ],
      },
    ];

    await Product.insertMany(sampleProducts);
    res.json({ message: "✅ Sample products inserted successfully!" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Get all products
app.get("/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Filter products by category
app.get("/products/category/:category", async (req, res) => {
  try {
    const { category } = req.params;
    const products = await Product.find({ category });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Get products with a specific variant color
app.get("/products/variants/:color", async (req, res) => {
  try {
    const { color } = req.params;
    const products = await Product.find({ "variants.color": color });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Project specific variant details (e.g., color and stock only)
app.get("/products/variant-details", async (req, res) => {
  try {
    const products = await Product.find({}, { name: 1, "variants.color": 1, "variants.stock": 1, _id: 0 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ✅ Start the server
const PORT = 5000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on http://localhost:${PORT}`)
);
