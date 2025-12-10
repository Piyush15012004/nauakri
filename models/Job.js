import mongoose from "mongoose";

const JobSchema = new mongoose.Schema({
    employer: { type: mongoose.Schema.Types.ObjectId, ref: "Employer", required: true },
    employerEmail: { type: String },
    jobTitle: { type: String },
    jobRole: { type: String },
    openings: { type: Number, default: 1 },
    experience: { type: String },
    workMode: { type: String },
    salaryRange: { type: String },
    skills: { type: String },
    education: { type: String },
    workingHours: { type: String },
    jobType: { type: String },
    hiringUrgency: { type: String },
    interviewMode: { type: String },
    benefits: { type: String },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Job", JobSchema);