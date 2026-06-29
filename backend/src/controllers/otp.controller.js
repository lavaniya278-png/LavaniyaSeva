import { sendOTP, verifyOTP } from "../utils/twilioClient.js";
import User from "../models/user.model.js";

// Send OTP
export const sendOtp = async (req, res) => {
    const { phone } = req.body;
    
    try {
        if (!phone) {
            return res.status(400).json({ 
                success: false,
                message: "Phone number is required" 
            });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ phone: phone });
        
        if (existingUser) {
            return res.status(400).json({ 
                success: false,
                message: "This phone number is already registered. Please login instead." 
            });
        }
        
        const result = await sendOTP(phone);
        
        if (result.success) {
            res.status(200).json({
                success: true,
                message: "OTP sent successfully",
            });
        } else {
            res.status(500).json({ 
                success: false, 
                message: result.message || "Failed to send OTP" 
            });
        }

    } catch (error) {
        console.error("Send OTP error for phone:", phone, ":", error);
        res.status(500).json({ 
            success: false, 
            message: "Server error. Please try again later" 
        });
    }
};

// Verify OTP
export const verifyOtp = async (req, res) => {
    const { phone, otp } = req.body;
    
    try {
        if (!phone || !otp) {
            return res.status(400).json({ 
                success: false, 
                message: "Phone number and OTP are required" 
            });
        }

        const result = await verifyOTP(phone, otp);

        if (!result.success) {
            return res.status(400).json({ 
                success: false,
                message: result.message || "Invalid OTP" 
            });
        }

        // OTP verified successfully
        // Check if user exists and update verification status
        let user = await User.findOne({ phone });
        
        if (user) {
            // User exists, update verification
            user.phoneVerified = true;
            user.otpVerifiedAt = new Date();
            await user.save({ validateBeforeSave: false });
        }
        
        // For signup flow, it's okay if user doesn't exist yet
        res.status(200).json({
            success: true,
            message: "OTP verified successfully",
            user: user ? {
                id: user._id,
                phone: user.phone,
                phoneVerified: user.phoneVerified,
            } : null,
            phoneVerified: true
        });
        
    } catch (error) {
        console.error("Verify OTP error:", error);
        res.status(500).json({ 
            success: false, 
            message: "Server error. Please try again later" 
        });
    }
};