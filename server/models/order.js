
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        studentName: {
            type: String,
            required: true
        },

        rollNumber: {
            type: String,
            required: true
        },

        phone: {
            type: String,
            required: true
        },

        pickupPin: {
            type: String,
            required: true
        },

        isPickupVerified: {
            type: Boolean,
            default: false
        },

        items: [
            {
                foodId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Food",
                    required: true
                },

                name: {
                    type: String,
                    required: true
                },

                price: {
                    type: Number,
                    required: true
                },

                quantity: {
                    type: Number,
                    required: true,
                    min: 1
                }
            }
        ],

        totalAmount: {
            type: Number,
            required: true
        },

        status: {
            type: String,
            enum: [
                "Order Placed",
                "Preparing",
                "Ready for Pickup",
                "Collected",
                "Cancelled"
            ],
            default: "Order Placed"
        }
    },
    {
        timestamps: true
    }
);

const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
