import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

// Middleware to verify JWT token
export const verifyToken = async (req, res, next) => {
    try {
        const token = req.header("Authorization")?.replace("Bearer ", "") || req.cookies.accessToken;
        
        if (!token) {
            return res.status(401).json({ 
                success: false, 
                message: "Access denied. No token provided." 
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        console.error("Token verification error:", error);
        
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ 
                success: false, 
                message: "Token expired. Please login again." 
            });
        }
        
        return res.status(401).json({ 
            success: false, 
            message: "Invalid token." 
        });
    }
};

// Middleware to verify user exists and is active
export const verifyUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(404).json({ 
                success: false, 
                message: "User not found." 
            });
        }
        
        if (!user.isActive) {
            return res.status(403).json({ 
                success: false, 
                message: "Account is deactivated. Please contact support." 
            });
        }
        
        req.userDoc = user;
        next();
    } catch (error) {
        console.error("User verification error:", error);
        return res.status(500).json({ 
            success: false, 
            message: "Server error during user verification." 
        });
    }
};

// Middleware to check user roles
export const verifyRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !req.user.role) {
            return res.status(403).json({ 
                success: false, 
                message: "Access denied. No role information." 
            });
        }
        
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ 
                success: false, 
                message: "Access denied. Insufficient permissions." 
            });
        }
        
        next();
    };
};

// // Middleware to verify phone number is verified
// export const verifyPhoneVerified = (req, res, next) => {
//     if (!req.userDoc || !req.userDoc.phoneVerified) {
//         return res.status(403).json({ 
//             success: false, 
//             message: "Please verify your phone number first." 
//         });
//     }
//     next();
// };

// Combined middleware for full authentication
export const authenticate = [verifyToken, verifyUser];

// Combined middleware for authenticated and phone verified users
// export const authenticateVerified = [verifyToken, verifyUser, verifyPhoneVerified];
