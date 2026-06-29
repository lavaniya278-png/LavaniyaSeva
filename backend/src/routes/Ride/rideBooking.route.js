// routes/rideBookingRoutes.js
import express from "express";
import {
  createRideBooking,
  getRideBookings,
  getRideBookingById,
  updateRideBookingStatus,
  deleteRideBooking,
} from "../controllers/rideBookingController.js";
import { authenticate, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// User creates ride booking
router.post("/bookings", /*authenticate,*/ createRideBooking);

// Admin: get all bookings
router.get("/bookings", authenticate, admin, getRideBookings);

// Admin: get single
router.get("/bookings/:id", authenticate, admin, getRideBookingById);

// Admin: update status
router.patch("/bookings/:id/status", authenticate, admin, updateRideBookingStatus);

// Admin: delete
router.delete("/bookings/:id", authenticate, admin, deleteRideBooking);

export default router;
