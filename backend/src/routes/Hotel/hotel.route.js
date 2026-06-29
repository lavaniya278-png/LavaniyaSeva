import {Router} from "express";
import {
  uploadHotelImage,
  createHotel,
  getAllHotels,
  getHotelById,
  updateHotel,
  deleteHotel
} from "../../controllers/Hotel/hotel.controller.js";
import { authenticate, verifyRole } from "../../middlewares/auth.middleware.js";

const router = Router();

// ROUTES
router.post("/upload-image", authenticate, verifyRole("hotel_owner"), uploadHotelImage); //upload Hotel Image
router.post("/create", authenticate, verifyRole("hotel_owner"), createHotel); //create Hotel

router.get("/", getAllHotels); //fetch hotels
router.get("/:id", getHotelById); //fetch hotel 

router.put("/:id", authenticate, verifyRole("hotel_owner"), updateHotel);  //update Hotel
router.delete("/:id", authenticate, verifyRole("hotel_owner"), deleteHotel);  //delete Hotel
   

export default router;
