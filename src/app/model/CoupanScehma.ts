// models/Coupon.ts
import mongoose, { Schema } from "mongoose";

const UsedBySchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: "User" },
  usedAt: { type: Date, default: Date.now },
  orderId: { type: Schema.Types.ObjectId, ref: "Order", required: false },
});

const CouponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    discountType: { type: String, enum: ["percentage", "flat"], required: true },
    discountValue: { type: Number, required: true },
    minPurchase: { type: Number, default: 0 },
    maxDiscount: { type: Number }, // optional
    validFrom: { type: Date, required: true },
    validTill: { type: Date, required: true },
    usageLimit: { type: Number, default: null }, // null = unlimited
    usageLimitPerUser: { type: Number, default: 1 },
    usageCount: { type: Number, default: 0 },
    usedBy: [UsedBySchema],
    isActive: { type: Boolean, default: true },

// Coupon.ts (Mongoose Schema)

 
  },
  { timestamps: true }
);

export default mongoose.models.Coupon || mongoose.model("Coupon", CouponSchema);
