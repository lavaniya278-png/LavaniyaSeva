import mongoose from "mongoose";

const { Schema, model, models } = mongoose;

import bcrypt from "bcryptjs";

const userSchema = new Schema(
  {
    fullName: {
      type: String,
      required: [true, "Please provide your full name"],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, "Please provide your email"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    phone: {
      type: String,
      required: [true, "Please provide your phone number"],
      trim: true,
      unique: true,
      match: [/^\+?\d{10,15}$/, "Please provide a valid phone number"]



    },
    password: {
      type: String,
      required: [true, "Please provide a password"],
      minlength: 6,
      select: false,
    },
    avatar: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["user", "admin", "tiffin_provider", "restaurant_owner", "vehicle_owner", "hotel_owner"],
      default: "user",
    },
    wallet: {
      type: Number,
      default: 0,
    },
    kycStatus: {
      type: String,
      enum: ["none", "pending", "approved", "rejected"],
      default: "none",
    },
    bookings: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Booking",
      },
    ],


    isActive: {
      type: Boolean,
      default: true,
    },
    address: {
      street: String,
      city: String,
      state: String,
      pincode: String,
      country: {
        type: String,
        default: "India",
      },
    },

    kyc: {
      identity: {
        aadhaarFront: String,
        aadhaarBack: String,
        panCard: String,
        selfie: String,
        addressProof: String,
      },
      bank: {
        accountHolderName: String,
        accountNumber: String,
        ifsc: String,
        bankName: String,
        upiId: String,
        isBankVerified: { type: Boolean, default: false },
      },
      status: {
        type: String,
        enum: ["none", "pending", "approved", "rejected"],
        default: "none",
      },
      gstNumber: {
        type: String,
        match: [/^[0-9]{15}$/, "Invalid GST number"],
      },
      gstCertificate: String,
      proofType: {
        type: String,
        enum: ["GST", "PropertyPaper", "RentAgreement", "ElectricityBill"]
      },

      adminNote: String,
      submittedAt: Date,
      verifiedAt: Date,
    },
    otp: {
      type: String,
      select: false,
    },

    otpExpiry: {
      type: Date,
    },


    otpVerifiedAt: {
      type: Date
    },


    resetPasswordToken: String,
    resetPasswordExpiry: Date,

    refreshToken: {
      type: String
    },
    refreshTokenExpiry: {
      type: Date
    },


    phoneVerified: {
      type: Boolean,
      default: false,
    },

    emailVerified: {
      type: Boolean,
      default: false,
    }


  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare password
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = models.User || model("User", userSchema);
export default User;

