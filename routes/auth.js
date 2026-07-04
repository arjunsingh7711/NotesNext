import { auth } from "../middlewares/auth.js";
import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { User } from "../models/user.js";
import { sendOTP } from "../services/mail.js";

const router = express.Router();

function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

// ================= SIGNUP =================
router.post("/signup", async (req, res) => {

    try {

        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const otp = generateOTP();

        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

        await User.create({
            name,
            email,
            password: hashedPassword,
            otp,
            otpExpiry,
            isVerified: false
        });

        // Send OTP in background
        sendOTP(email, otp)
            .then(() => console.log("OTP sent successfully"))
            .catch(err => console.log(err));

        return res.json({
            message: "OTP sent to your email. Please verify your account."
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Server Error"
        });

    }

});

// ================= VERIFY OTP =================
router.post("/verify-otp", async (req, res) => {

    try {

        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.json({
                message: "User not found"
            });
        }

        if (user.otp !== otp) {
            return res.json({
                message: "Invalid OTP"
            });
        }

        if (new Date() > user.otpExpiry) {
            return res.json({
                message: "OTP Expired"
            });
        }

        user.isVerified = true;
        user.otp = "";
        user.otpExpiry = null;

        await user.save();

        res.json({
            message: "Email Verified Successfully ✅"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Server Error"
        });

    }

});
// ================= FORGOT PASSWORD =================
router.post("/forgot-password", async (req, res) => {

    try {

        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.json({
                message: "User not found"
            });
        }

        const otp = generateOTP();

        user.otp = otp;
        user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

        await user.save();

        sendOTP(email, otp)
            .then(() => console.log("Reset OTP sent"))
            .catch(err => console.log(err));

        return res.json({
            message: "Password reset OTP sent successfully ✅"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Server Error"
        });

    }

});


// ================= VERIFY RESET OTP =================
router.post("/verify-reset-otp", async (req, res) => {

    try {

        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.json({
                message: "User not found"
            });
        }

        if (user.otp !== otp) {
            return res.json({
                message: "Invalid OTP"
            });
        }

        if (new Date() > user.otpExpiry) {
            return res.json({
                message: "OTP Expired"
            });
        }

        return res.json({
            message: "OTP Verified Successfully ✅"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Server Error"
        });

    }

});

// ================= RESET PASSWORD =================
router.post("/reset-password", async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.json({
                message: "User not found"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        user.password = hashedPassword;
        user.otp = "";
        user.otpExpiry = null;

        await user.save();

        res.json({
            message: "Password Reset Successfully ✅"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Server Error"
        });

    }

});

// ================= LOGIN =================
router.post("/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.json({
                message: "User not found"
            });
        }

        if (!user.isVerified) {
            return res.json({
                message: "Please verify your email first."
            });
        }

        const match = await bcrypt.compare(password, user.password);

        if (!match) {
            return res.json({
                message: "Wrong password"
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                name: user.name
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

res.json({
    message: "Login success",
    token,
    avatar: user.avatar
});

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Server Error"
        });

    }

});

// UPDATE AVATAR
router.put("/avatar", auth, async (req, res) => {

    const { avatar } = req.body;

    await User.findByIdAndUpdate(req.user.id, {
        avatar
    });

    res.json({
        message: "Avatar updated successfully ✅"
    });

});

// GET CURRENT USER
router.get("/me", auth, async (req, res) => {

    const user = await User.findById(req.user.id).select("-password");

    res.json(user);

});

export default router;