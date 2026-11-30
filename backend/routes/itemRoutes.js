
const express = require("express");

const Item = require("../models/Item");

const protect = require("../middleware/authMiddleware");

const router = express.Router();


// Add Lost or Found Item

router.post("/", protect, async (req, res) => {

    try {

        const item = await Item.create(req.body);

        res.status(201).json({

            message: "Item added successfully",

            item

        });

    } catch (error) {

        res.status(400).json({ message: error.message });

    }

});


// Get all items with search and filters

router.get("/", async (req, res) => {

    try {

        const { keyword, category, location, listingType } = req.query;

        let filter = {};

        if (keyword) {

            filter.$or = [

                { itemName: { $regex: keyword, $options: "i" } },

                { description: { $regex: keyword, $options: "i" } }

            ];

        }

        if (category) filter.category = category;

        if (location) {

            filter.location = { $regex: location, $options: "i" };

        }

        if (listingType) filter.listingType = listingType;

        const items = await Item.find(filter).sort({ createdAt: -1 });

        res.json(items);

    } catch (error) {

        res.status(500).json({ message: error.message });

    }

});


// Get single item

router.get("/:id", async (req, res) => {

    try {

        const item = await Item.findById(req.params.id);

        if (!item) {

            return res.status(404).json({ message: "Item not found" });

        }

        res.json(item);

    } catch (error) {

        res.status(400).json({ message: error.message });

    }

});


// Update item

router.put("/:id", protect, async (req, res) => {

    try {

        const item = await Item.findByIdAndUpdate(

            req.params.id,

            req.body,

            { new: true, runValidators: true }

        );

        if (!item) {

            return res.status(404).json({ message: "Item not found" });

        }

        res.json({

            message: "Item updated successfully",

            item

        });

    } catch (error) {

        res.status(400).json({ message: error.message });

    }

});


// Delete item - Admin only

router.delete("/:id", protect, async (req, res) => {

    try {

        // Check admin permission

        if (req.user.role !== "admin") {

            return res.status(403).json({

                message: "Access denied. Admin only."

            });

        }

        const item = await Item.findByIdAndDelete(req.params.id);

        if (!item) {

            return res.status(404).json({

                message: "Item not found"

            });

        }

        res.json({

            message: "Item deleted successfully"

        });

    } catch (error) {

        res.status(400).json({ message: error.message });

    }

});


module.exports = router;
