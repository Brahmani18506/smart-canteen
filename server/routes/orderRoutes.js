
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Order = require("../models/order");
const User = require("../models/user");
const { auth, managerOnly } = require("../middleware/auth");

// GET ORDERS
router.get("/", auth, async (req, res) => {
    try {
        const filter =
            req.user.role === "manager"
                ? {}
                : { studentId: req.user.id };

        const orders = await Order.find(filter).sort({ createdAt: -1 });

        res.status(200).json(orders);
    } catch (error) {
        console.error("Fetch orders error:", error);
        res.status(500).json({
            message: "Failed to fetch orders."
        });
    }
});

// PLACE ORDER - STUDENTS ONLY
router.post("/", auth, async (req, res) => {
    try {
        if (req.user.role !== "student") {
            return res.status(403).json({
                message: "Only students can place orders."
            });
        }

        const {
            items,
            totalAmount,
            preferences,
            specialInstructions
        } = req.body;

        if (
            !Array.isArray(items) ||
            items.length === 0 ||
            totalAmount === undefined
        ) {
            return res.status(400).json({
                message: "Please provide valid order details."
            });
        }

        const student = await User.findById(req.user.id);

        if (!student) {
            return res.status(404).json({
                message: "Student account not found."
            });
        }

        const pickupPin = Math.floor(
            1000 + Math.random() * 9000
        ).toString();

        const newOrder = new Order({
            studentId: student._id,
            studentName: student.name,
            rollNumber: student.rollNumber,
            phone: student.phone,
            items,
            totalAmount,
            pickupPin,
            status: "Order Placed",
            preferences: preferences || [],
            specialInstructions: specialInstructions || ""
        });

        const savedOrder = await newOrder.save();

        res.status(201).json({
            message: "Order placed successfully!",
            order: savedOrder,
            ...savedOrder.toObject()
        });

    } catch (error) {
        console.error("Place order error:", error);

        res.status(500).json({
            message: "Failed to place order.",
            error: error.message
        });
    }
});

// UPDATE ORDER STATUS - MANAGER ONLY
router.patch("/:id/status", auth, managerOnly, async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        const statusMapping = {
            Pending: "Order Placed",
            Preparing: "Preparing",
            Ready: "Ready for Pickup",
            Completed: "Collected",
            Cancelled: "Cancelled"
        };

        if (!statusMapping[status]) {
            return res.status(400).json({
                message: "Invalid order status."
            });
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid order ID."
            });
        }

        const order = await Order.findByIdAndUpdate(
            id,
            { status: statusMapping[status] },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        res.status(200).json({
            message: "Order status updated successfully.",
            order
        });

    } catch (error) {
        console.error("Status update error:", error);

        res.status(500).json({
            message: "Failed to update order status."
        });
    }
});

module.exports = router;
