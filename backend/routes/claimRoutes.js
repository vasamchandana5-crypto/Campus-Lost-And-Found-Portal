const express = require("express");
const Claim = require("../models/Claim");
const Item = require("../models/Item");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Submit a claim
router.post("/:itemId", protect, async (req, res) => {
    try {
        const item = await Item.findById(req.params.itemId);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        const claim = await Claim.create({
            item: item._id,
            claimant: req.user.id,
            message: req.body.message
        });

        res.status(201).json({
            message: "Claim submitted successfully",
            claim
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// Get logged-in user's claims
router.get("/my", protect, async (req, res) => {
    try {
        const claims = await Claim.find({
            claimant: req.user.id
        }).populate("item");

        res.json(claims);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Admin: View all claims
router.get("/", protect, async (req, res) => {
    try {
        console.log("Logged in role:", req.user.role);

        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Admin access required"
            });
        }

        const claims = await Claim.find()
            .populate("item")
            .populate("claimant", "name email");

        res.json(claims);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Admin: Approve or reject a claim
router.patch("/:id", protect, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({
                message: "Admin access required"
            });
        }

        const { status } = req.body;

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be Approved or Rejected"
            });
        }

        const claim = await Claim.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!claim) {
            return res.status(404).json({
                message: "Claim not found"
            });
        }

        if (status === "Approved") {
            await Item.findByIdAndUpdate(claim.item, {
                status: "Claimed"
            });
        }

        res.json({
            message: `Claim ${status.toLowerCase()} successfully`,
            claim
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;