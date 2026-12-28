
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        rollNumber: {
            type: String,
            unique: true,
            sparse: true,
            trim: true,
            uppercase: true,
        },

        phone: {
            type: String,
            trim: true,
        },

        password: {
            type: String,
            required: true,
        },

        role: {
            type: String,
            enum: ["student", "manager"],
            default: "student",
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
