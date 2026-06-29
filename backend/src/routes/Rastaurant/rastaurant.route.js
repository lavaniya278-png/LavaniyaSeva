import { Router } from "express";
import {
  uploadRestaurantImage,
  createRestaurant,
  getMyRestaurants,
  getRestaurantById,
  updateRestaurant,
  deleteRestaurant,
  getPublicRestaurants,
} from "../../controllers/Rastaurant/restaurant.controller.js";

import { authenticate, verifyRole } from "../../middlewares/auth.middleware.js";

const router = Router();

/* ================= PUBLIC ================= */

// 🌍 PUBLIC – show all restaurants
router.get("/public", getPublicRestaurants);

// 🌍 PUBLIC – single restaurant
router.get("/public/:id", getRestaurantById);

/* ================= IMAGE UPLOAD ================= */
router.post(
  "/upload-image",
  authenticate,
  verifyRole("restaurant_owner"),
  uploadRestaurantImage
);

/* ================= OWNER ================= */
router.post(
  "/create",
  authenticate,
  verifyRole("restaurant_owner"),
  createRestaurant
);

router.get(
  "/",
  authenticate,
  verifyRole("restaurant_owner"),
  getMyRestaurants
);

router.put(
  "/:id",
  authenticate,
  verifyRole("restaurant_owner"),
  updateRestaurant
);

router.delete(
  "/:id",
  authenticate,
  verifyRole("restaurant_owner"),
  deleteRestaurant
);

export default router;
