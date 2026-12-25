
const express = require("express");
const router = express.Router();

const Order = require("../models/order");
const Food = require("../models/food");

// 1. Place a new order
router.post("/", async (req, res) => {
    try {
        const { studentName, rollNumber, phone, items } = req.body;

        // Validate student details
        if (!studentName || !rollNumber || !phone) {
            return res.status(400).json({
                message: "Student name, roll number and phone number are required"
            });
        }

        if (!/^\d{10}$/.test(String(phone))) {
            return res.status(400).json({
                message: "Enter a valid 10-digit phone number"
            });
        }

        if (!Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                message: "Please add at least one food item"
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const food = await Food.findById(item.foodId);

            if (!food || !food.isAvailable) {
                return res.status(400).json({
                    message: "Food item is unavailable"
                });
            }

            if (!Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({
                    message: "Invalid food quantity"
                });
            }

            totalAmount += food.price * item.quantity;

            orderItems.push({
                foodId: food._id,
                name: food.name,
                price: food.price,
                quantity: item.quantity
            });
        }

        // Generate a four-digit pickup PIN
        const pickupPin = String(
            Math.floor(1000 + Math.random() * 9000)
        );

        const order = new Order({
            studentName,
            rollNumber,
            phone,
            pickupPin,
            items: orderItems,
            totalAmount
        });

        const savedOrder = await order.save();

        res.status(201).json(savedOrder);

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 2. Get all orders
router.get("/", async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 3. Update order status
router.patch("/:id/status", async (req, res) => {
    try {
        const statusMap = {
            "Order Placed": "Order Placed",
            "Preparing": "Preparing",
            "Ready": "Ready for Pickup",
            "Ready for Pickup": "Ready for Pickup",
            "Completed": "Collected",
            "Collected": "Collected",
            "Cancelled": "Cancelled"
        };

        const requestedStatus = req.body.status;
        const newStatus = statusMap[requestedStatus];

        if (!newStatus) {
            return res.status(400).json({
                message: "Invalid order status",
                receivedStatus: requestedStatus
            });
        }

        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status: newStatus },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json({
            message: "Order status updated successfully",
            order
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 4. Verify pickup PIN
router.patch("/:id/verify-pin", async (req, res) => {
    try {
        const { pickupPin } = req.body;

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        if (order.status !== "Ready for Pickup") {
            return res.status(400).json({
                message: "Order is not ready for pickup"
            });
        }

        if (order.isPickupVerified) {
            return res.status(400).json({
                message: "Pickup PIN has already been verified"
            });
        }

        if (String(pickupPin) !== order.pickupPin) {
            return res.status(400).json({
                message: "Incorrect pickup PIN"
            });
        }

        order.isPickupVerified = true;
        order.status = "Collected";

        await order.save();

        res.json({
            message: "Pickup verified successfully!",
            order
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;
