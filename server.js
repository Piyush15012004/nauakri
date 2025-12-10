import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors({
    origin: "https://naukaribuddy.com",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
}));
app.use(express.json());

const PORT = process.env.PORT || 5000;
const adminEmail = process.env.ADMIN_EMAIL || "piyushiitian7@gmail.com";

// ---------------- MONGOOSE SCHEMAS ----------------

// Employer Schema
const employerSchema = new mongoose.Schema({
    companyName: { type: String, required: true },
    businessType: { type: String, required: true },
    industry: String,
    website: String,
    employerName: { type: String, required: true },
    designation: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    location: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});

// Job Schema
const jobSchema = new mongoose.Schema({
    employerId: { type: mongoose.Schema.Types.ObjectId, ref: "Employer" },
    jobTitle: { type: String, required: true },
    jobRole: { type: String, required: true },
    openings: { type: Number, required: true },
    experience: String,
    workMode: String,
    salaryRange: String,
    skills: String,
    education: String,
    workingHours: String,
    jobType: String,
    hiringUrgency: String,
    interviewMode: String,
    benefits: String,
    description: String,
    isVerified: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
});

// Internship Schema
const internshipSchema = new mongoose.Schema({
    employerId: { type: mongoose.Schema.Types.ObjectId, ref: "Employer" },
    title: { type: String, required: true },
    role: { type: String, required: true },
    openings: { type: Number, required: true },
    duration: String,
    workMode: String,
    stipend: String,
    skills: String,
    education: String,
    description: String,
    isVerified: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
});

// Candidate Schema
// Candidate Schema
const candidateSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: String,
    resume: String,
    city: String,
    qualification: String,
    experience: String,
    jobCategory: String,
    workType: String,
    salaryExpectation: { type: Number, default: 0 },

    // ✅ add this field so status survives reloads
    jobStatus: {
        type: String,
        enum: ["pending", "shortlisted", "selected", "rejected"],
        default: "pending"
    },

    internshipStatus: {
        type: String,
        enum: ["pending", "shortlisted", "selected", "rejected"],
        default: "pending"
    },


    appliedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }],
    savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }],
    appliedInternships: [{ type: mongoose.Schema.Types.ObjectId, ref: "Internship" }],
    savedInternships: [{ type: mongoose.Schema.Types.ObjectId, ref: "Internship" }],
    createdAt: { type: Date, default: Date.now },
});


// ---------------- MODELS ----------------
const Employer = mongoose.model("Employer", employerSchema);
const Job = mongoose.model("Job", jobSchema);
const Internship = mongoose.model("Internship", internshipSchema);
const Candidate = mongoose.model("Candidate", candidateSchema);

// ---------------- MONGODB CONNECTION ----------------
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("✅ MongoDB connected successfully");
        app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
    })
    .catch((err) => console.error("❌ MongoDB connection error:", err));

// ---------------- EMPLOYER ROUTES ----------------

// Register employer
app.post("/api/employers", async(req, res) => {
    try {
        const data = req.body;
        const requiredFields = ["companyName", "businessType", "employerName", "designation", "phone", "email", "location"];
        for (let field of requiredFields) {
            if (!data[field]) return res.status(400).json({ message: `${field} is required` });
        }
        const existing = await Employer.findOne({ email: data.email });
        if (existing) return res.status(400).json({ message: "Employer already exists" });

        const employer = new Employer({...data });
        await employer.save();
        res.status(201).json({ message: "Employer created successfully", data: employer });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get all employers (Admin)
app.get("/api/employers", async(req, res) => {
    try {
        const userEmail = req.query.email;
        if (userEmail !== adminEmail) return res.status(403).json({ message: "Access denied" });

        const employers = await Employer.find().sort({ createdAt: -1 });
        res.json(employers);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get applied candidates for an employer's jobs
app.get("/api/employers/:employerId/applied-candidates", async(req, res) => {
    try {
        const employerId = req.params.employerId;
        const jobs = await Job.find({ employerId }).select("_id jobTitle");
        const jobIds = jobs.map((j) => j._id);
        const candidates = await Candidate.find({ appliedJobs: { $in: jobIds } }).populate("appliedJobs", "jobTitle workMode");
        res.json({ jobs, candidates });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

// ---------------- JOB ROUTES ----------------

// Post a job
app.post("/api/jobs", async(req, res) => {
    try {
        const data = req.body;
        const requiredFields = ["jobTitle", "jobRole", "openings", "employerId"];
        for (let field of requiredFields) {
            if (!data[field]) return res.status(400).json({ message: `${field} is required` });
        }
        const employer = await Employer.findById(data.employerId);
        if (!employer) return res.status(404).json({ message: "Employer not found" });

        const job = new Job({...data });
        await job.save();
        res.status(201).json({ message: "Job posted successfully", data: job });
    } catch (err) {
        console.error("Error posting job:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get jobs by employer
app.get("/api/employers/:employerId/jobs", async(req, res) => {
    try {
        const jobs = await Job.find({ employerId: req.params.employerId }).sort({ createdAt: -1 });
        res.json(jobs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get all verified jobs
app.get("/api/jobs/all", async(req, res) => {
    try {
        const jobs = await Job.find({ isVerified: true }).populate("employerId", "companyName location email").sort({ createdAt: -1 });
        res.json(jobs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Verify a job (Admin)
app.put("/api/jobs/:jobId/verify", async(req, res) => {
    try {
        const email = req.query.email;
        if (email !== adminEmail) return res.status(403).json({ message: "Access denied" });

        const job = await Job.findByIdAndUpdate(req.params.jobId, { isVerified: true }, { new: true });
        if (!job) return res.status(404).json({ message: "Job not found" });

        res.json(job);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});







// ---------------- CANDIDATE ROUTES ----------------

// Register candidate
app.post("/api/candidates/register", async(req, res) => {
    try {
        const data = req.body;
        const requiredFields = ["fullName", "email", "phone", "city"];
        for (let field of requiredFields) {
            if (!data[field]) return res.status(400).json({ message: `${field} is required` });
        }
        const existing = await Candidate.findOne({ email: data.email });
        if (existing) return res.status(400).json({ message: "Candidate already registered" });

        const candidate = new Candidate({
            ...data,
            qualification: data.qualification || "",
            experience: data.experience || "",
            jobCategory: data.jobCategory || "",
            workType: data.workType || "",
            salaryExpectation: data.salaryExpectation || 0,
        });
        await candidate.save();
        res.status(201).json({ message: "Candidate registered successfully", data: candidate });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Check if candidate exists
app.get("/api/candidates/check", async(req, res) => {
    try {
        const email = req.query.email;
        if (!email) return res.status(400).json({ message: "Email query param required" });
        const candidate = await Candidate.findOne({ email });
        res.json({ exists: !!candidate, candidate });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Apply for job
app.post("/api/candidates/apply", async(req, res) => {
    try {
        const { email, jobId } = req.body;
        if (!email || !jobId) return res.status(400).json({ message: "Email and jobId required" });

        const candidate = await Candidate.findOne({ email });
        if (!candidate) return res.status(404).json({ message: "Candidate not found" });

        if (candidate.appliedJobs.includes(jobId)) return res.status(400).json({ message: "Already applied to this job" });

        candidate.appliedJobs.push(jobId);
        await candidate.save();

        res.json({ message: "Applied successfully", appliedJobs: candidate.appliedJobs });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get candidate's applied jobs
app.get("/api/employers/:employerId/applied-candidates", async(req, res) => {
    try {
        const employerId = req.params.employerId;

        // Jobs
        const jobs = await Job.find({ employerId }).select("_id jobTitle workMode");
        const jobIds = jobs.map(j => j._id);

        // Internships
        const internships = await Internship.find({ employerId }).select("_id title duration");
        const internshipIds = internships.map(i => i._id);

        // Candidates who applied to jobs or internships
        const candidates = await Candidate.find({
                $or: [
                    { appliedJobs: { $in: jobIds } },
                    { appliedInternships: { $in: internshipIds } },
                ],
            })
            .populate("appliedJobs", "jobTitle workMode")
            .populate("appliedInternships", "title duration");

        res.json({ jobs, internships, candidates });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});


// Save / Unsave job
app.post("/api/candidates/save-job", async(req, res) => {
    try {
        const { email, jobId } = req.body;
        const candidate = await Candidate.findOne({ email });
        if (!candidate) return res.status(404).json({ message: "Candidate not found" });

        if (!candidate.savedJobs.includes(jobId)) candidate.savedJobs.push(jobId);
        await candidate.save();
        res.json({ message: "Job saved", savedJobs: candidate.savedJobs });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

app.post("/api/candidates/unsave-job", async(req, res) => {
    try {
        const { email, jobId } = req.body;
        const candidate = await Candidate.findOne({ email });
        if (!candidate) return res.status(404).json({ message: "Candidate not found" });

        candidate.savedJobs = candidate.savedJobs.filter((id) => id.toString() !== jobId);
        await candidate.save();
        res.json({ message: "Job unsaved", savedJobs: candidate.savedJobs });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

app.get("/api/candidates/:email/saved-jobs", async(req, res) => {
    try {
        const candidate = await Candidate.findOne({ email: req.params.email }).populate("savedJobs");
        if (!candidate) return res.status(404).json({ message: "Candidate not found" });

        res.json({ savedJobs: candidate.savedJobs || [] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get candidate's applied jobs
app.get("/api/candidates/:email/applied-jobs", async(req, res) => {
    try {
        const candidate = await Candidate.findOne({ email: req.params.email })
            .populate("appliedJobs");
        if (!candidate)
            return res.status(404).json({ message: "Candidate not found" });

        res.json({ appliedJobs: candidate.appliedJobs || [] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});




// ---------------- STATS API ----------------
app.get("/api/stats", async(req, res) => {
    try {
        const totalJobs = await Job.countDocuments({ isVerified: true });
        const totalInternships = await Internship.countDocuments({ isVerified: true });
        const totalEmployers = await Employer.countDocuments();
        const totalCandidates = await Candidate.countDocuments();

        res.json({ totalJobs, totalInternships, totalEmployers, totalCandidates });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// ---------------- UPDATE JOB ----------------
app.put("/api/employers/:employerId/jobs/:jobId", async(req, res) => {
    try {
        const { employerId, jobId } = req.params;
        const updateData = req.body;

        const job = await Job.findOneAndUpdate({ _id: jobId, employerId },
            updateData, { new: true }
        );

        if (!job) return res.status(404).json({ message: "Job not found or you are not authorized" });

        res.json(job);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// ---------------- UPDATE INTERNSHIP ----------------
app.put("/api/employers/:employerId/internships/:internshipId", async(req, res) => {
    try {
        const { employerId, internshipId } = req.params;
        const updateData = req.body;

        const internship = await Internship.findOneAndUpdate({ _id: internshipId, employerId },
            updateData, { new: true }
        );

        if (!internship) return res.status(404).json({ message: "Internship not found or you are not authorized" });

        res.json(internship);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Post a new internship
app.post("/api/internships", async(req, res) => {
    try {
        const data = req.body;
        const requiredFields = ["title", "role", "openings", "employerId"];
        for (let field of requiredFields) {
            if (!data[field])
                return res.status(400).json({ message: `${field} is required` });
        }

        const employer = await Employer.findById(data.employerId);
        if (!employer)
            return res.status(404).json({ message: "Employer not found" });

        const internship = new Internship({...data });
        await internship.save();

        res.status(201).json({ message: "Internship posted successfully", data: internship });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});
// Get internships by employer
app.get("/api/employers/:employerId/internships", async(req, res) => {
    try {
        const internships = await Internship.find({ employerId: req.params.employerId }).sort({ createdAt: -1 });
        res.json(internships);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

app.get("/api/internships", async(req, res) => {
    try {
        const internships = await Internship.find().sort({ createdAt: -1 });
        console.log(internships); // <-- Check server logs
        res.json(internships);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});


// POST /api/candidates/apply-internship
app.post("/api/candidates/apply-internship", async(req, res) => {
    try {
        const { email, internshipId } = req.body;
        if (!email || !internshipId) {
            return res.status(400).json({ message: "Email and internshipId are required" });
        }

        const candidate = await Candidate.findOne({ email });
        if (!candidate) return res.status(404).json({ message: "Candidate not found" });

        // Check if already applied
        if (candidate.appliedInternships.includes(internshipId)) {
            return res.status(400).json({ message: "Already applied to this internship" });
        }

        candidate.appliedInternships.push(internshipId);
        await candidate.save();

        res.json({ message: "Applied successfully", appliedInternships: candidate.appliedInternships });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});


// Get applied candidates for an employer's internships
app.get("/api/employers/:employerId/applied-internship-candidates", async(req, res) => {
    try {
        const employerId = req.params.employerId;
        const internships = await Internship.find({ employerId }).select("_id title");
        const internshipIds = internships.map(i => i._id);
        const candidates = await Candidate.find({ appliedInternships: { $in: internshipIds } })
            .populate("appliedInternships", "title duration workMode");
        res.json({ internships, candidates });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Verify an internship (Admin)
app.put("/api/internships/:internshipId/verify", async(req, res) => {
    try {
        const email = req.query.email;
        if (email !== adminEmail) return res.status(403).json({ message: "Access denied" });

        const internship = await Internship.findByIdAndUpdate(
            req.params.internshipId, { isVerified: true }, { new: true }
        );

        if (!internship) return res.status(404).json({ message: "Internship not found" });

        res.json(internship);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// Get all verified internships (Public API for frontend)
app.get("/api/internships/all", async(req, res) => {
    try {
        const internships = await Internship.find({ isVerified: true })
            .populate("employerId", "companyName location email")
            .sort({ createdAt: -1 });

        res.json(internships);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});

// ✅ Add this route to fix the 404
app.get("/api/employers/:employerId/applied-internships", async(req, res) => {
    try {
        const employerId = req.params.employerId;

        // Fetch internships posted by employer
        const internships = await Internship.find({ employerId }).select("_id title duration");

        // Extract internship IDs
        const internshipIds = internships.map(i => i._id);

        // Fetch candidates who applied
        const candidates = await Candidate.find({ appliedInternships: { $in: internshipIds } })
            .populate("appliedInternships", "title duration");

        res.json({ internships, candidates });
    } catch (err) {
        console.error("Error fetching internship applied candidates:", err);
        res.status(500).json({ message: "Server error" });
    }
});






app.get("/api/candidates/:email/applied-internships", async(req, res) => {
    try {
        const candidate = await Candidate.findOne({ email: req.params.email })
            .populate("appliedInternships");
        if (!candidate)
            return res.status(404).json({ message: "Candidate not found" });

        res.json({ appliedInternships: candidate.appliedInternships || [] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error" });
    }
});


import multer from "multer";
import path from "path";
import fs from "fs";


dotenv.config();


app.use(cors());
app.use(express.json());

// ---------------- CONFIG ----------------

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/kaudes";
const UPLOAD_DIR = path.join(process.cwd(), "uploads");

// Create uploads folder if missing
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

// ---------------- MONGODB CONNECTION ----------------
mongoose
    .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log("✅ MongoDB connected"))
    .catch((err) => console.error("❌ MongoDB connection error:", err));

// ---------------- FILE SCHEMA ----------------
const fileSchema = new mongoose.Schema({
    email: { type: String, required: true },
    originalName: String,
    filename: String,
    path: String,
    uploadedAt: { type: Date, default: Date.now },
});

const File = mongoose.model("File", fileSchema);

// ---------------- MULTER STORAGE ----------------
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOAD_DIR),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + "-" + file.originalname);
    },
});
const upload = multer({ storage });

// ---------------- ROUTES ----------------

// 📤 Upload Files (CV/Certificates)
app.post("/api/upload", upload.array("files"), async(req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ error: "Email is required" });

        const fileDocs = await Promise.all(
            req.files.map(async(file) => {
                const newFile = new File({
                    email,
                    originalName: file.originalname,
                    filename: file.filename,
                    path: `/uploads/${file.filename}`,
                });
                return await newFile.save();
            })
        );

        res.json({ message: "Files uploaded successfully", files: fileDocs });
    } catch (err) {
        console.error("Upload error:", err);
        res.status(500).json({ error: "File upload failed" });
    }
});

// 📥 Get Uploaded Files by Email
app.get("/api/files", async(req, res) => {
    try {
        const { email } = req.query;
        if (!email) return res.status(400).json({ error: "Email required" });

        const files = await File.find({ email }).sort({ uploadedAt: -1 });
        res.json({ files });
    } catch (err) {
        console.error("Fetch files error:", err);
        res.status(500).json({ error: "Failed to fetch files" });
    }
});

// 🗑️ Optional: Delete file by ID
app.delete("/api/files/:id", async(req, res) => {
    try {
        const file = await File.findById(req.params.id);
        if (!file) return res.status(404).json({ error: "File not found" });

        const filePath = path.join(UPLOAD_DIR, file.filename);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        await file.deleteOne();
        res.json({ message: "File deleted successfully" });
    } catch (err) {
        console.error("Delete error:", err);
        res.status(500).json({ error: "Failed to delete file" });
    }
});

// 🌐 Serve static uploads
app.use("/uploads", express.static(UPLOAD_DIR));

// ---------------- START SERVER ----------------
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));



// ✅ Fix Google Signup 404
app.post("/api/employers/register", async(req, res) => {
    try {
        const data = req.body;
        const requiredFields = [
            "companyName",
            "businessType",
            "employerName",
            "designation",
            "phone",
            "email",
            "location",
        ];
        for (let field of requiredFields) {
            if (!data[field]) return res.status(400).json({ message: `${field} is required` });
        }

        const existing = await Employer.findOne({ email: data.email });
        if (existing) return res.status(200).json({ message: "Employer already exists", data: existing });

        const employer = new Employer({...data });
        await employer.save();
        res.status(201).json({ message: "Employer registered successfully", data: employer });
    } catch (err) {
        console.error("Registration error:", err);
        res.status(500).json({ message: "Server error" });
    }
});


import { sendStatusEmail, } from "./notifications.js";

app.patch("/api/candidates/:candidateId/job-status", async(req, res) => {
    try {
        const { status } = req.body;
        const candidate = await Candidate.findByIdAndUpdate(
            req.params.candidateId, { jobStatus: status }, { new: true }
        );

        if (!candidate) return res.status(404).json({ message: "Candidate not found" });

        await sendStatusEmail(candidate.email, candidate.fullName, status);

        res.json({ success: true, message: "Job status updated", candidate });
    } catch (err) {
        res.status(500).json({ message: "Failed to update job status" });
    }
});

app.patch("/api/candidates/:candidateId/internship-status", async(req, res) => {
    try {
        const { status } = req.body;
        const candidate = await Candidate.findByIdAndUpdate(
            req.params.candidateId, { internshipStatus: status }, { new: true }
        );

        if (!candidate) return res.status(404).json({ message: "Candidate not found" });

        await sendStatusEmail(candidate.email, candidate.fullName, status);

        res.json({ success: true, message: "Internship status updated", candidate });
    } catch (err) {
        res.status(500).json({ message: "Failed to update internship status" });
    }
});