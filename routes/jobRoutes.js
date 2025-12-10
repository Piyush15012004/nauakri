import express from "express";
import Job from "../models/Job.js";
import Employer from "../models/employer.js";
import { authMiddleware } from "../middleware/auth.js";

const router = express.Router();

/**
 * POST /api/jobs
 * Create a job. Employer must be authenticated.
 */
router.post("/", authMiddleware, async(req, res) => {
    try {
        const employer = req.employer;
        const payload = req.body;
        const job = await Job.create({
            ...payload,
            employer: employer._id,
            employerEmail: employer.email
        });
        return res.status(201).json({ message: "Job created", data: job });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

/**
 * GET /api/jobs
 * Return jobs by employer or query filters
 */
router.get("/", authMiddleware, async(req, res) => {
    try {
        const q = {};
        const adminEmail = process.env.ADMIN_EMAIL;
        if (req.employer.email !== adminEmail) {
            q.employer = req.employer._id;
        }
        // add basic filters from query if needed
        if (req.query.jobType) q.jobType = req.query.jobType;
        const jobs = await Job.find(q).sort({ createdAt: -1 }).lean();
        return res.json(jobs);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

/**
 * GET /api/jobs/:id
 */
router.get("/:id", authMiddleware, async(req, res) => {
    try {
        const job = await Job.findById(req.params.id).populate("employer").lean();
        if (!job) return res.status(404).json({ message: "Job not found" });
        // if not admin ensure owner
        const adminEmail = process.env.ADMIN_EMAIL;
        if (req.employer.email !== adminEmail && job.employer._id.toString() !== req.employer._id.toString()) {
            return res.status(403).json({ message: "Forbidden" });
        }
        return res.json(job);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

/**
 * PUT /api/jobs/:id  (update)
 * DELETE /api/jobs/:id
 */
router.put("/:id", authMiddleware, async(req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ message: "Job not found" });
        const adminEmail = process.env.ADMIN_EMAIL;
        if (req.employer.email !== adminEmail && job.employer.toString() !== req.employer._id.toString()) {
            return res.status(403).json({ message: "Forbidden" });
        }
        Object.assign(job, req.body);
        await job.save();
        return res.json({ message: "Job updated", data: job });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

router.delete("/:id", authMiddleware, async(req, res) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) return res.status(404).json({ message: "Job not found" });
        const adminEmail = process.env.ADMIN_EMAIL;
        if (req.employer.email !== adminEmail && job.employer.toString() !== req.employer._id.toString()) {
            return res.status(403).json({ message: "Forbidden" });
        }
        await job.remove();
        return res.json({ message: "Job deleted" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: "Server error" });
    }
});

export default router;