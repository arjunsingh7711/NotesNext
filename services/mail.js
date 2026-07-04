import dotenv from "dotenv";
dotenv.config();

import nodemailer from "nodemailer";

console.log("MAIL USER:", process.env.EMAIL_USER);
console.log("MAIL PASS:", process.env.EMAIL_PASS);

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});
transporter.verify(function (error, success) {
    if (error) {
        console.log("VERIFY ERROR:", error);
    } else {
        console.log("SMTP Server is ready ✅");
    }
});

export async function sendOTP(email, otp) {
    try {
        const info = await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "NoteNest Email Verification OTP",
            html: `
                <h2>Welcome to NoteNest</h2>
                <p>Your OTP is:</p>
                <h1>${otp}</h1>
                <p>This OTP will expire in 10 minutes.</p>
            `
        });

        console.log("✅ Mail Sent Successfully");
        console.log(info);

    } catch (err) {
        console.error("❌ Mail Error:");
        console.error(err);
        throw err;
    }
}