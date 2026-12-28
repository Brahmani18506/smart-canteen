const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

// Import routes
const authRoutes = require("./routes/authRoutes");
const foodRoutes = require("./routes/foodRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.status(200).send("Smart Canteen Backend is Running!");
});

app.get("/api/test", (req, res) => {
    res.status(200).json({
        message: "Backend connected successfully!",
        status: "Success",
    });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/orders", orderRoutes);

// Handle unknown routes with JSON
app.use((req, res) => {
    res.status(404).json({
        message: "API route not found",
        path: req.originalUrl,
    });
});

// Error handler
app.use((error, req, res, next) => {
    console.error("Server error:", error);

    res.status(error.status || 500).json({
        message: error.message || "Internal server error",
    });
});

// Connect MongoDB and start server
const PORT = process.env.PORT || 5000;

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`Smart Canteen Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB Connection Failed:", error.message);
    });