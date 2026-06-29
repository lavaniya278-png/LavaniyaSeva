import {Router}from "express";
const router = Router();

import {
  getVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  uploadVehicleImage,
} from "../../controllers/Ride/vehicle.controller.js";

import { authenticate, verifyRole } from "../../middlewares/auth.middleware.js";


// VEHICLE ROUTES
router.get("/vehicles", getVehicles);
router.post("/vehicles", authenticate ,verifyRole("vehicle_owner"), createVehicle);
router.put("/vehicles/:id", authenticate ,verifyRole("vehicle_owner"), updateVehicle);
router.delete("/vehicles/:id", authenticate ,verifyRole("vehicle_owner"), deleteVehicle);

router.post("/vehicles/upload", authenticate, verifyRole("vehicle_owner"), uploadVehicleImage);

export default router;
