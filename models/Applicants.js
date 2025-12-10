const mongoose = require("mongoose");

const ApplicantSchema = new mongoose.Schema({
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    name: String,
    email: String,
    phone: String,
    resumeUrl: String, // optional
    coverLetter: String,
    appliedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model("Applicant", ApplicantSchema);