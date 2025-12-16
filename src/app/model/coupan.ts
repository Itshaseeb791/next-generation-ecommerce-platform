
export type DiscountType = "percentage" | "flat";

export interface Coupon {
  _id?: string;
  code: string; 
  discountType: DiscountType;
  discountValue: number; // percentage (10) or flat amount (500)
  minPurchase?: number; // optional
  maxDiscount?: number; // optional cap (useful for percentage)
  validFrom: string; // ISO date string
  validTill: string; // ISO date string
  usageLimit?: number | null; // total times coupon can be used (null = unlimited)
  usageLimitPerUser?: number; // times single user can use (default 1)
  usageCount?: number; // maintained on server
//   isActive: boolean;
//   createdAt?: string;
//   updatedAt?: string;
}
