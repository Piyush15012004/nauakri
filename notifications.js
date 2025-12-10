import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// ------------------ EMAIL SETUP ------------------ //
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

export async function sendStatusEmail(email, name, status) {
    const statusMessages = {
        selected: `Congratulations ${name}! 🎉 You have been selected.`,
        shortlisted: `${name}, you have been shortlisted.`,
        rejected: `${name}, thank you for applying. Unfortunately, you were not selected.`,
        pending: `${name}, your application status is pending for review.`
    };

    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Application Status Update",
        html: `<p>${statusMessages[status] || "Status updated."}</p>`
    };

    return transporter.sendMail(mailOptions);
}