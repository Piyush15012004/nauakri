const express = require("express");
const router = express.Router();
const Job = require("../models/Job");
const authMiddleware = require("../middleware/auth"); // optional if you use JWT

// --- GET jobs for an employer ---
router.get("/", authMiddleware, async(req, res) => {
    try {
        const employerId = req.user.id; // if using auth middleware
        // Or, if you pass employerId as query param:
        // const employerId = req.query.employerId;

        const jobs = await Job.find({ employerId }).sort({ createdAt: -1 });
        res.json(jobs);
    } catch (err) {
        console.error("Error fetching jobs:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// --- PUT verify a job ---
router.put("/:jobId/verify", authMiddleware, async(req, res) => {
    try {
        const { jobId } = req.params;
        const { isVerified } = req.body;

        const updatedJob = await Job.findByIdAndUpdate(
            jobId, { isVerified }, { new: true }
        );

        if (!updatedJob) return res.status(404).json({ message: "Job not found" });

        res.json(updatedJob);
    } catch (err) {
        console.error("Error verifying job:", err);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;