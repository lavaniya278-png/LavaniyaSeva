import { Router } from "express";
import {
  createRazorpayOrder,
  verifyPayment,
  getRestaurantOrders,
  getRestaurantOrderById,
  updateOrderStatus,
} from "../../controllers/Rastaurant/order.controller.js";

import { authenticate, verifyRole } from "../../middlewares/auth.middleware.js";

const router = Router();

/* PUBLIC (QR MENU) */
router.post("/create-order", createRazorpayOrder);
router.post("/verify", verifyPayment);


/* RESTAURANT OWNER */
router.get(
  "/restaurant-orders",
  authenticate,
  verifyRole("restaurant_owner"),
  getRestaurantOrders
);

router.put(
  "/:orderId/status",
  authenticate,
  verifyRole("restaurant_owner"),
  updateOrderStatus
);


// PUBLIC (BOOKING SUCCESS)   
router.get(
  "/:id", getRestaurantOrderById
);

export default router;
