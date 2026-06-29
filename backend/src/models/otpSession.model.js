import mongoose from "mongoose";

const otpSchema = new mongoose.Schema({
  phone: { type: String, required: true, unique: true },
  verified: { type: Boolean, default: false },
  verifiedAt: Date,
  expiresAt: Date
});

export default mongoose.model("OtpSession", otpSchema);
