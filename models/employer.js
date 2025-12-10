const mongoose = require("mongoose");

const EmployerSchema = new mongoose.Schema({
    companyName: { type: String, required: true },
    businessType: { type: String, required: true },
    industry: { type: String, default: "Commerce" },
    website: { type: String },
    employerName: { type: String, required: true },
    designation: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    location: { type: String, required: true },
    jobTitle: { type: String, required: true },
    jobRole: { type: String, required: true },
    openings: { type: Number, required: true },
    experience: { type: String, required: true },
    workMode: { type: String, required: true },
    salaryRange: { type: String, required: true },
    skills: { type: String, required: true },
    education: { type: String, required: true },
    workingHours: { type: String },
    jobType: { type: String, required: true },
    hiringUrgency: { type: String, required: true },
    interviewMode: { type: String, required: true },
    benefits: { type: String },
    description: { type: String },
}, { timestamps: true });

module.exports = mongoose.model("Employer", EmployerSchema);