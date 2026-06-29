import express from "express";
import { createOrder, verifyPayment, payAtHotelBooking , getAllRoomBookings } from "../../controllers/Hotel/roomBooking.controller.js";
import { authenticate, verifyRole } from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create-order", createOrder);
router.post("/verify-payment", verifyPayment);
router.post("/pay-at-hotel", payAtHotelBooking);

router.get("/",authenticate, verifyRole("hotel_owner"),getAllRoomBookings);


export default router;
