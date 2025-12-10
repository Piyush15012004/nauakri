const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/auth");
const Job = require("../models/Job");
const Applicant = require("../models/Applicant");
const Employer = require("../models/employer");

// POST /api/employers/jobs -> create job
router.post("/jobs", verifyToken, async(req, res) => {
    try {
        const employerId = req.user.id;
        const job = new Job({...req.body, employer: employerId });
        const saved = await job.save();
        return res.status(201).json({ job: saved });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Job post failed", error: err.message });
    }
});

// GET /api/employers/jobs -> all jobs for logged-in employer
router.get("/jobs", verifyToken, async(req, res) => {
    try {
        const employerId = req.user.id;
        const jobs = await Job.find({ employer: employerId }).sort({ createdAt: -1 });
        return res.json({ jobs });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Failed to fetch jobs" });
    }
});

// GET /api/employers/jobs/:jobId/applicants -> applicants for a job
router.get("/jobs/:jobId/applicants", verifyToken, async(req, res) => {
    try {
        const { jobId } = req.params;
        // ensure employer owns the job
        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ message: "Job not found" });
        if (String(job.employer) !== req.user.id) return res.status(403).json({ message: "Forbidden" });

        const applicants = await Applicant.find({ job: jobId }).sort({ appliedAt: -1 });
        return res.json({ applicants });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Failed to fetch applicants" });
    }
});

// PUT /api/employers/jobs/:jobId -> edit job
router.put("/jobs/:jobId", verifyToken, async(req, res) => {
    try {
        const { jobId } = req.params;
        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ message: "Job not found" });
        if (String(job.employer) !== req.user.id) return res.status(403).json({ message: "Forbidden" });

        Object.assign(job, req.body);
        const updated = await job.save();
        return res.json({ job: updated });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Failed to update job" });
    }
});

// PATCH /api/employers/jobs/:jobId/close -> close job
router.patch("/jobs/:jobId/close", verifyToken, async(req, res) => {
    try {
        const { jobId } = req.params;
        const job = await Job.findById(jobId);
        if (!job) return res.status(404).json({ message: "Job not found" });
        if (String(job.employer) !== req.user.id) return res.status(403).json({ message: "Forbidden" });

        job.status = "Closed";
        await job.save();
        return res.json({ message: "Job closed" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Failed to close job" });
    }
});

// GET /api/employers/analytics -> compute metrics for employer
router.get("/analytics", verifyToken, async(req, res) => {
    try {
        const employerId = req.user.id;
        const jobs = await Job.find({ employer: employerId });
        const totalJobs = jobs.length;
        const activeJobs = jobs.filter(j => j.status !== "Closed").length;
        const totalApplicants = await Applicant.countDocuments({ job: { $in: jobs.map(j => j._id) } });
        // sum impressions & clicks
        const impressions = jobs.reduce((a, b) => a + (b.impressions || 0), 0);
        const clicks = jobs.reduce((a, b) => a + (b.clicks || 0), 0);
        return res.json({ totalJobs, activeJobs, totalApplicants, impressions, clicks });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Failed to compute analytics" });
    }
});

// GET /api/employers/profile -> get employer profile info
router.get("/profile", verifyToken, async(req, res) => {
    try {
        const emp = await Employer.findById(req.user.id).select("-password");
        if (!emp) return res.status(404).json({ message: "Profile not found" });
        return res.json({ profile: emp });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Failed to fetch profile" });
    }
});

module.exports = router;
// in routes/employer.js
router.delete("/jobs/:jobId", verifyToken, async(req, res) => {
    try {
        const j = await Job.findById(req.params.jobId);
        if (!j) return res.status(404).json({ message: "Not found" });
        if (String(j.employer) !== req.user.id) return res.status(403).json({ message: "Forbidden" });
        await j.remove();
        return res.json({ message: "Deleted" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
});