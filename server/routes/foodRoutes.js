
const express = require("express");
const router = express.Router();

const Food = require("../models/food");

// 1. Add a new food item
router.post("/", async (req, res) => {
    try {
        const food = new Food(req.body);

        const savedFood = await food.save();

        res.status(201).json(savedFood);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// 2. Get all food items
router.get("/", async (req, res) => {
    try {
        const foods = await Food.find();

        res.json(foods);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// 3. Update food availability
router.patch("/:id/availability", async (req, res) => {
    try {
        const food = await Food.findByIdAndUpdate(
            req.params.id,
            { isAvailable: req.body.isAvailable },
            { new: true, runValidators: true }
        );

        if (!food) {
            return res.status(404).json({
                message: "Food item not found"
            });
        }

        res.json(food);
    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;
