import express from "express";
import { getDashboard } from "../../controllers/Hotel/dashboard.controller.js";
import {authenticate} from "../../middlewares/auth.middleware.js";
import { verifyRole } from "../../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", authenticate,verifyRole("hotel_owner"), getDashboard);

export default router;
