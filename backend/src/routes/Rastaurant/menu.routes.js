import { Router } from "express";
import { authenticate, verifyRole } from "../../middlewares/auth.middleware.js";
import Restaurant  from "../../models/Restaurant/restaurant.model.js";

import {
  createCategory,
  getCategories,
  updateCategory,
  deleteCategory,
} from "../../controllers/Rastaurant/menuCategory.controller.js";

import {
  uploadMenuItemImage,
  createMenuItem,
  getMenuItems,
  updateMenuItem,
  deleteMenuItem,
} from "../../controllers/Rastaurant/menuItem.controller.js";
import { checkOwnership } from "../../middlewares/checkOwnership.js";

const router = Router();


/* 🌍 PUBLIC */
router.get("/public/categories", getCategories);
router.get("/public/items", getMenuItems);

/* 🔐 OWNER */

/* CATEGORY */
router.post("/categories", authenticate , verifyRole("restaurant_owner"), createCategory);

router.get("/categories",authenticate , verifyRole("restaurant_owner"), getCategories);

router.put("/categories/:id", authenticate, verifyRole("restaurant_owner"), updateCategory);
router.delete("/categories/:id", authenticate, verifyRole("restaurant_owner"), deleteCategory);

/* ITEMS */
router.post("/items/upload-image", authenticate, verifyRole("restaurant_owner"), uploadMenuItemImage);
router.post("/items", authenticate, verifyRole("restaurant_owner"), createMenuItem);
router.get("/items", authenticate, verifyRole("restaurant_owner"), getMenuItems);
router.put("/items/:id", authenticate, verifyRole("restaurant_owner"), updateMenuItem);
router.delete("/items/:id", authenticate, verifyRole("restaurant_owner"), deleteMenuItem);

export default router;
