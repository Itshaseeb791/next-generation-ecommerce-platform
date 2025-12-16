import mongoose, { Schema, Document } from "mongoose";

export type PromoType = "percentage" | "flat";

export interface PromotionCondition {
  appliesToAllProducts?: boolean;
  allowedCategories?: string[];
  allowedProducts?: string[];
  excludedCategories?: string[];
  excludedProducts?: string[];
}

export interface PromotionDocument extends Document {
  name: string;
  description?: string;
  code?: string;
  type: PromoType;
  value: number;
  minPurchase?: number;
  maxDiscount?: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  stackable?: boolean;
  priority?: number;
  usageLimit?: number | null;
  usageLimitPerUser?: number | null;
  usageCount?: number;
  metadata?: Record<string, any>;
  conditions?: PromotionCondition;
}

const PromotionSchema = new Schema<PromotionDocument>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String },
    // code: {
    //   type: String,
    //   trim: true,
    //   unique: true,
    //   sparse: true,
    //   uppercase: true, // ✅ normalize promo codes
    // },
    type: {
      type: String,
      enum: ["percentage", "flat"],
      required: true,
    },
    value: {
      type: Number,
      required: true,
      min: [0, "Discount value must be positive"],
      validate: {
        validator: function (v: number) {
          if (this.type === "percentage") {
            return v > 0 && v <= 100;
          }
          if (this.type === "flat") {
            return v > 0;
          }
          return false;
        },
        message: "Invalid discount value for selected discount type",
      },
    },
    minPurchase: { type: Number, default: 0 },
    maxDiscount: { type: Number },
    startDate: { type: Date, required: true },
    endDate: {
      type: Date,
      required: true,
      validate: {
        validator: function (v: Date) {
          return v > this.startDate;
        },
        message: "End date must be after start date",
      },
    },
    isActive: { type: Boolean, default: true },
    stackable: { type: Boolean, default: false },
    priority: { type: Number, default: 1 },
    usageLimit: { type: Number, default: null, min: 1 },
    usageLimitPerUser: { type: Number, default: null, min: 1 },
    usageCount: { type: Number, default: 0, min: 0 },
    metadata: { type: Object, default: {} },
    conditions: {
      appliesToAllProducts: { type: Boolean, default: true },
      allowedCategories: { type: [String], default: [] },
      allowedProducts: { type: [String], default: [] },
      excludedCategories: { type: [String], default: [] },
      excludedProducts: { type: [String], default: [] },
    },
  },
  { timestamps: true }
);

// ✅ Pre-save hook to check conflicts
PromotionSchema.pre("save", function (next) {
  const promo = this as PromotionDocument;

  // If appliesToAllProducts is true, allowed/excluded lists should be empty
  if (promo.conditions?.appliesToAllProducts) {
    if (
      promo.conditions.allowedProducts?.length ||
      promo.conditions.allowedCategories?.length
    ) {
      return next(
        new Error(
          "If 'appliesToAllProducts' is true, allowedProducts/allowedCategories must be empty"
        )
      );
    }
  }

  // Prevent product from being in both allowed and excluded
  if (
    promo.conditions?.allowedProducts?.some((p) =>
      promo.conditions?.excludedProducts?.includes(p)
    )
  ) {
    return next(new Error("A product cannot be both allowed and excluded"));
  }

  // Prevent category from being in both allowed and excluded
  if (
    promo.conditions?.allowedCategories?.some((c) =>
      promo.conditions?.excludedCategories?.includes(c)
    )
  ) {
    return next(new Error("A category cannot be both allowed and excluded"));
  }

  next();
});

export default mongoose.models.Promotion ||
  mongoose.model<PromotionDocument>("Promotion", PromotionSchema);
