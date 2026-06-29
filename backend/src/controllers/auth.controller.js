import User from "../models/user.model.js";
import {
    generateAccessToken,
    generateRefreshToken,
} from "../utils/generateTokens.js";

import crypto from "crypto";
import { sendEmail } from "../utils/sendEmail.js";


const isProduction = process.env.NODE_ENV === "production";

const REFRESH_TOKEN_COOKIE_OPTIONS = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "None" : "Lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};


// Register a new user
export const signup = async (req, res, next) => {
    const { fullName, email, phone, password, role } = req.body;
    try {
        if (!fullName || !email || !phone || !password || !role) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const allowedRoles = [
            "user",
            "admin",
            "tiffin_provider",
            "restaurant_owner",
            "vehicle_owner",
            "hotel_owner",
        ];
        if (role && !allowedRoles.includes(role)) {
            return res.status(400).json({ success: false, message: "Invalid role type" });
        }

        const existingUser = await User.findOne({
            $or: [{ email }, { phone }],
        });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }
        const user = new User({
            fullName: fullName,
            email: email,
            phone: phone,
            password: password,
            role: role || "user",
        });



        const accessToken = generateAccessToken(user._id, user.role);
        const refreshToken = generateRefreshToken(user._id);


        user.refreshToken = refreshToken;
        user.refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await user.save();


        res.cookie("refreshToken", refreshToken, REFRESH_TOKEN_COOKIE_OPTIONS);

        res.status(201).json({
            message: "User registered successfully",
            accessToken,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role: user.role,
                phoneVerified: user.phoneVerified,
                emailVerified: user.emailVerified,

            },
        });



    } catch (error) {
        console.error("Signup error:", error);
        res.status(500).json({ message: "Server error. Please try again later" });
    }
};

// Login user
export const login = async (req, res, next) => {
    const { emailOrPhone, password } = req.body;
    try {
        if (!emailOrPhone || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const user = await User.findOne({
            $or: [{ email: emailOrPhone }, { phone: emailOrPhone }],
        }).select("+password");

        if (!user) return res.status(400).json({ message: "Invalid credentials" });

        const isMatch = await user.comparePassword(password);

        if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

        if (!user.isActive)
            return res.status(403).json({ message: "Account is deactivated. Please contact support." });

        // if (!user.phoneVerified)
        //     return res.status(403).json({ message: "Please verify your phone number using OTP" });

        const accessToken = generateAccessToken(user._id, user.role);
        const refreshToken = generateRefreshToken(user._id);

        user.refreshToken = refreshToken;
        user.refreshTokenExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now


        await user.save({ validateBeforeSave: false });

        res.cookie("refreshToken", refreshToken, REFRESH_TOKEN_COOKIE_OPTIONS);
        res.status(200).json({
            message: "Login successful",
            accessToken,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role: user.role,
                phoneVerified: user.phoneVerified,
                emailVerified: user.emailVerified,
            },
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Server error. Please try again later" });
    }
};

// Logout user
export const logout = async (req, res, next) => {
    try {


        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) return res.status(400).json({ message: "No refresh token found" });


        const user = await User.findOne({
            refreshToken,
        });


        if (!user) {
            res.clearCookie("refreshToken", REFRESH_TOKEN_COOKIE_OPTIONS);
            return res.status(200).json({ message: "Logged out successfully" });
        }

        user.refreshToken = null;
        user.refreshTokenExpiry = null;
        await user.save({ validateBeforeSave: false });


        res.clearCookie("refreshToken", REFRESH_TOKEN_COOKIE_OPTIONS);
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        console.error("Logout error:", error);
        res.status(500).json({ message: "Server error. Please try again later" });
    }
};

export const getProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId).select(
            "-password -refreshToken -refreshTokenExpiry"
        );
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json({ user });
    } catch (error) {
        console.error("Get profile error:", error);
        res.status(500).json({ message: "Server error. Please try again later" });
    }
};

export const updateProfile = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { fullName, email, phone } = req.body;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        if (fullName) user.fullName = fullName;
        if (email) user.email = email;
        if (phone) user.phone = phone;


        await user.save();
        res.status(200).json({ message: "Profile updated successfully" });
    } catch (error) {
        console.error("Update profile error:", error);
        res.status(500).json({ message: "Server error. Please try again later" });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required" });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // 🔐 Secure token
        const resetToken = crypto.randomBytes(32).toString("hex");

        user.resetPasswordToken = resetToken;
        user.resetPasswordExpiry = Date.now() + 15 * 60 * 1000; // 15 min
        await user.save({ validateBeforeSave: false });

        const resetLink = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

        await sendEmail(
            user.email,
            "Reset Your Password – May Your Journey",
            `
            <div style="font-family: Arial">
              <h2>Password Reset Request</h2>
              <p>Click the link below to reset your password:</p>
              <a href="${resetLink}" target="_blank">${resetLink}</a>
              <p>This link will expire in 15 minutes.</p>
              <br/>
              <p>If you didn’t request this, please ignore.</p>
            </div>
            `
        );

        res.status(200).json({
            message: "Password reset link sent to your email"
        });

    } catch (error) {
        console.error("Forgot password error:", error);
        res.status(500).json({ message: "Server error" });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { newPassword } = req.body;

        if (!newPassword) {
            return res.status(400).json({ message: "New password is required" });
        }

        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpiry: { $gt: Date.now() }
        }).select("+password");

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired reset link" });
        }

        user.password = newPassword; // bcrypt hook auto hash karega
        user.resetPasswordToken = undefined;
        user.resetPasswordExpiry = undefined;

        await user.save();

        res.status(200).json({
            message: "Password reset successful. Please login again."
        });

    } catch (error) {
        console.error("Reset password error:", error);
        res.status(500).json({ message: "Server error" });
    }
};


