import mongoose from "mongoose";

const businessProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    businessName: {
      type: String,
      required: true,
      trim: true
    },
    ownerName: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      trim: true
    },
    address: {
      type: String,
      trim: true
    },
    upiId: {
      type: String,
      trim: true
    },
    paymentLink: {
      type: String,
      trim: true
    },
    logoUrl: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

export const BusinessProfile = mongoose.model("BusinessProfile", businessProfileSchema);
