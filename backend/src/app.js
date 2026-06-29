import express from "express";
import cors from "cors";
import { applySecurityMiddlewares } from "./middlewares/security.js";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.route.js";
import otpRoutes from './routes/otp.route.js'
import hotelRoutes from "./routes/Hotel/hotel.route.js";
import roomRoutes from "./routes/Hotel/room.route.js";
import roomBookingRoutes from "./routes/Hotel/roomBooking.route.js";
import hoteldashboardRoutes from "./routes/Hotel/dashboard.route.js";
import rideRoutes from "./routes/Ride/ride.route.js";

import mapmyindiaRoutes from "./routes/Ride/mapmyindia.route.js";
import contactRoutes from "./routes/contact.route.js";

import restaurantRoutes from "./routes/Rastaurant/rastaurant.route.js";
import menuRoutes from "./routes/Rastaurant/menu.routes.js";
import orderRoutes from "./routes/Rastaurant/order.routes.js";


const app = express();

app.set("trust proxy", 1);

// Body Parsers
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// CORS

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    credentials: true,
  })
);

// Security Middlewares
applySecurityMiddlewares(app);

// Cookie Parser
app.use(cookieParser());

// ===== Routes =====
app.use("/api/auth", authRoutes);
app.use("/api/auth", otpRoutes);

app.use("/api/hotels", hotelRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/room-booking", roomBookingRoutes);
app.use("/api/hotel-dashboard", hoteldashboardRoutes);

app.use("/api/ride", rideRoutes);


app.use("/api/restaurants", restaurantRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);

app.use("/api/map", mapmyindiaRoutes);

app.use("/api/contact", contactRoutes);

// ========= Global Error Handler =========
app.use((err, req, res, next) => {
  console.error("🔥 SERVER ERROR:", err.message);
  console.error("STACK TRACE:", err.stack);

  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
});

export default app;
