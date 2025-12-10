import express from "express";
import nodemailer from "nodemailer";

const router = express.Router();

router.post("/send-welcome-email", async(req, res) => {
    const { name, email, role } = req.body;
    console.log("📨 Email API hit:", { name, email, role }); // ✅ Add this line

    if (!email) return res.status(400).json({ message: "Email is required" });


    try {
        // Configure your email transport (e.g., Gmail)
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: "piyushiitian7@gmail.com", // ✅ Your Gmail ID
                pass: "jarw fntb fbrz pghn", // ⚠️ Gmail App Password (not your login password)
            },
        });

        // Custom message for role
        const subject =
            role === "employer" ?
            "Welcome to NaukriBuddy Employer Portal!" :
            "Welcome to NaukriBuddy Candidate Portal!";

        const htmlContent =
            role === "employer" ?
            `
        <h2>Welcome, ${name}!</h2>
        <p>Thank you for joining <strong>NaukriBuddy</strong> as an employer.</p>
        <p>You can now post jobs, review applications, and connect with talented candidates.</p>
        <p>— Team NaukriBuddy</p>
      ` :
            `
        <h2>Welcome, ${name}!</h2>
        <p>We’re excited to have you on <strong>NaukriBuddy</strong> as a candidate.</p>
        <p>Start exploring job opportunities and apply directly to top employers.</p>
        <p>— Team NaukriBuddy</p>
      `;

        // Send email
        await transporter.sendMail({
            from: '"NaukriBuddy" <yourgmail@gmail.com>',
            to: email,
            subject,
            html: htmlContent,
        });

        res.status(200).json({ message: "Welcome email sent successfully!" });
    } catch (error) {
        console.error("Email error:", error);
        res.status(500).json({ message: "Failed to send email" });
    }
});

export default router;