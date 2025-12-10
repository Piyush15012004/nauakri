const express = require("express");
const router = express.Router();
const Employer = require("../models/employer");

// ✅ POST a new job
router.post("/", async(req, res) => {
    try {
        const newEmployer = new Employer(req.body);
        await newEmployer.save();
        res
            .status(201)
            .json({ success: true, message: "Job post created successfully", data: newEmployer });
    } catch (error) {
        console.error("Error saving job:", error);
        res.status(500).json({ success: false, message: "Server error", error: error.message });
    }
});

// ✅ GET all jobs
router.get("/", async(req, res) => {
    try {
        const jobs = await Employer.find().sort({ createdAt: -1 });
        res.json(jobs);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;