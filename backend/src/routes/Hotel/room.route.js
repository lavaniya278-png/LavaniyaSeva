import { Router } from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { createRoom, getHotelRooms, getRoomById, updateRoom, deleteRoom, uploadRoomImage, toggleRoomStatus } from "../../controllers/Hotel/room.controller.js";

const router = Router();

router.post("/upload-image", authenticate, uploadRoomImage);
router.post("/", authenticate, createRoom);
router.get("/", getHotelRooms);
router.get("/:id", getRoomById);
router.put("/:id", authenticate, updateRoom);
router.delete("/:id", authenticate, deleteRoom);
router.put("/toggle-status/:id", authenticate, toggleRoomStatus);

export default router;
