import express from "express";
import mongoose from "mongoose";
import verifyToken from "./middleware/auth.js"; // Make sure this is ES module style

const router = express.Router();
const Internship = mongoose.model("Internship");
const Employer = mongoose.model("Employer");

// POST /api/internships
router.post("/api/internships", verifyToken, async(req, res) => {
    try {
        const data = req.body;

        // Required fields
        const requiredFields = ["employerId", "title", "role", "openings"];
        for (let field of requiredFields) {
            if (!data[field]) {
                return res.status(400).json({ message: `${field} is required` });
            }
        }

        // Check if employer exists
        const employer = await Employer.findById(data.employerId);
        if (!employer) {
            return res.status(404).json({ message: "Employer not found" });
        }

        // Create internship
        const internship = new Internship({
            employerId: data.employerId,
            title: data.title,
            role: data.role,
            openings: data.openings,
            duration: data.duration || "",
            workMode: data.workMode || "",
            stipend: data.stipend || "",
            skills: data.skills || "",
            education: data.education || "",
            description: data.description || "",
        });

        await internship.save();

        res.status(201).json({
            message: "Internship posted successfully",
            data: internship,
        });
    } catch (err) {
        console.error("Error posting internship:", err);
        res.status(500).json({ message: "Server error" });
    }
});

export default router;