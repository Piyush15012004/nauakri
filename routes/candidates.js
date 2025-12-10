// backend/routes/candidates.js

// Apply for internship
app.post("/api/candidates/apply-internship", async(req, res) => {
    try {
        const { email, internshipId } = req.body;
        if (!email || !internshipId) return res.status(400).json({ message: "Email and internshipId required" });

        const candidate = await Candidate.findOne({ email });
        if (!candidate) return res.status(404).json({ message: "Candidate not found" });

        if (candidate.appliedInternships.includes(internshipId))
            return res.status(400).json({ message: "Already applied to this internship" });

        candidate.appliedInternships.push(internshipId);
        await candidate.save();

        res.json({ message: "Applied successfully!", appliedInternships: candidate.appliedInternships });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});