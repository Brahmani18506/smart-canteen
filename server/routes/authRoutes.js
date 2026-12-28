
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const { auth } = require("../middleware/auth");

const router = express.Router();

// CREATE JWT TOKEN
function createToken(user) {
    return jwt.sign(
        {
            id: user._id,
            role: user.role,
            rollNumber: user.rollNumber || "",
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
}

// STUDENT SIGNUP
router.post("/signup", async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const rollNumber = String(req.body.rollNumber || "")
            .trim()
            .toUpperCase();
        const phone = String(req.body.phone || "").trim();
        const password = String(req.body.password || "");

        if (!name || !rollNumber || !phone || !password) {
            return res.status(400).json({
                message: "Please fill in all fields.",
            });
        }

        if (!/^[0-9]{10}$/.test(phone)) {
            return res.status(400).json({
                message: "Enter a valid 10-digit phone number.",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters.",
            });
        }

        // CHECK WHETHER ACCOUNT ALREADY EXISTS
        const existingUser = await User.findOne({
            rollNumber: rollNumber,
            role: "student",
        });

        if (existingUser) {
            return res.status(409).json({
                message: "An account with this roll number already exists. Please log in.",
            });
        }

        // HASH PASSWORD
        const hashedPassword = await bcrypt.hash(password, 10);

        // SAVE USER
        const user = await User.create({
            name,
            rollNumber,
            phone,
            password: hashedPassword,
            role: "student",
        });

        const token = createToken(user);

        return res.status(201).json({
            message: "Account created successfully!",
            token,
            user: {
                id: user._id,
                name: user.name,
                rollNumber: user.rollNumber,
                phone: user.phone,
                role: user.role,
            },
        });

    } catch (error) {
        console.error("Signup error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "This roll number is already registered.",
            });
        }

        return res.status(500).json({
            message: "Unable to create account.",
        });
    }
});

// STUDENT LOGIN
router.post("/login", async (req, res) => {
    try {
        const rollNumber = String(req.body.rollNumber || "")
            .trim()
            .toUpperCase();

        const password = String(req.body.password || "");

        if (!rollNumber || !password) {
            return res.status(400).json({
                message: "Enter your roll number and password.",
            });
        }

        // FIND STUDENT
        const user = await User.findOne({
            rollNumber,
            role: "student",
        });

        if (!user) {
            console.log("Student not found:", rollNumber);

            return res.status(401).json({
                message: "Invalid roll number or password.",
            });
        }

        // CHECK PASSWORD
        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            console.log("Password mismatch for:", rollNumber);

            return res.status(401).json({
                message: "Invalid roll number or password.",
            });
        }

        console.log("Student login successful:", rollNumber);

        return res.status(200).json({
            message: "Login successful!",
            token: createToken(user),
            user: {
                id: user._id,
                name: user.name,
                rollNumber: user.rollNumber,
                phone: user.phone,
                role: user.role,
            },
        });

    } catch (error) {
        console.error("Student login error:", error);

        return res.status(500).json({
            message: "Unable to log in.",
        });
    }
});

// MANAGER LOGIN
router.post("/manager-login", async (req, res) => {
    try {
        const username = String(req.body.username || "").trim();
        const password = String(req.body.password || "");

        if (
            !process.env.MANAGER_USERNAME ||
            !process.env.MANAGER_PASSWORD
        ) {
            return res.status(500).json({
                message: "Manager credentials are not configured.",
            });
        }

        if (
            username !== process.env.MANAGER_USERNAME ||
            password !== process.env.MANAGER_PASSWORD
        ) {
            return res.status(401).json({
                message: "Invalid manager username or password.",
            });
        }

        const manager = {
            _id: "manager",
            role: "manager",
            rollNumber: "",
        };

        return res.status(200).json({
            message: "Manager login successful!",
            token: createToken(manager),
            user: {
                id: "manager",
                name: "Manager",
                role: "manager",
            },
        });

    } catch (error) {
        console.error("Manager login error:", error);

        return res.status(500).json({
            message: "Unable to log in.",
        });
    }
});

// CHECK CURRENT LOGIN
router.get("/me", auth, async (req, res) => {
    try {
        if (req.user.role === "manager") {
            return res.json({
                user: {
                    id: "manager",
                    name: "Manager",
                    role: "manager",
                },
            });
        }

        const user = await User.findById(req.user.id)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "Account not found.",
            });
        }

        return res.json({ user });

    } catch (error) {
        console.error("Auth verification error:", error);

        return res.status(500).json({
            message: "Unable to verify account.",
        });
    }
});

module.exports = router;
