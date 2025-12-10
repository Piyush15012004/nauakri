const mongoose = require("mongoose");

const JobSchema = new mongoose.Schema({
    employer: { type: mongoose.Schema.Types.ObjectId, ref: "Employer", required: true },
    jobTitle: String,
    jobRole: { type: String, required: true },
    openings: Number,
    location: String,
    experience: String,
    workMode: String,
    salaryRange: String,
    skills: String,
    education: String,
    jobType: String,
    hiringUrgency: String,
    interviewMode: String,
    benefits: String,
    status: { type: String, enum: ["Active", "Closed"], default: "Active" },
    applicantsCount: { type: Number, default: 0 },
    impressions: { type: Number, default: 0 }, // for analytics
    clicks: { type: Number, default: 0 }, // for analytics
}, { timestamps: true });

module.exports = mongoose.model("Job", JobSchema);