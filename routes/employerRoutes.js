const express = require("express");
const router = express.Router();
const jwt = require("jsonwebtoken");
const Employer = require("../models/Employer");

const SECRET = "KAUDES_SECRET_KEY"; // change for production

// ✅ Employer Registration
router.post("/register", async(req, res) => {
    try {
        const data = req.body;

        const required = [
            "companyName", "businessType", "employerName", "designation", "phone",
            "email", "location", "jobTitle", "jobRole", "openings", "experience",
            "workMode", "salaryRange", "skills", "education", "jobType",
            "hiringUrgency", "interviewMode"
        ];

        for (let f of required) {
            if (!data[f]) return res.status(400).json({ message: `${f} is required` });
        }

        // Check duplicate email
        const existing = await Employer.findOne({ email: data.email });
        if (existing) return res.status(400).json({ message: "Employer already registered" });

        const employer = new Employer(data);
        await employer.save();

        const token = jwt.sign({ id: employer._id }, SECRET, { expiresIn: "7d" });

        res.status(201).json({
            success: true,
            message: "Registered successfully",
            token,
            employer,
        });
    } catch (err) {
        console.error("❌ Register Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
});

// ✅ Employer Login (by email)
router.post("/login", async(req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: "Email is required" });

        const employer = await Employer.findOne({ email });
        if (!employer) return res.status(404).json({ message: "Employer not found" });

        const token = jwt.sign({ id: employer._id }, SECRET, { expiresIn: "7d" });

        res.json({ success: true, token, employer });
    } catch (err) {
        console.error("❌ Login Error:", err);
        res.status(500).json({ message: "Server Error" });
    }
});

// ✅ Check Token
router.get("/me", async(req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ message: "No token" });

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, SECRET);

        const employer = await Employer.findById(decoded.id);
        if (!employer) return res.status(404).json({ message: "Employer not found" });

        res.json({ success: true, employer });
    } catch (err) {
        res.status(401).json({ message: "Invalid or expired token" });
    }
});

module.exports = router;