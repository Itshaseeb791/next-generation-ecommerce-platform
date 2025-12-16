export interface PromotionCondition {
  appliesToAllProducts: boolean;
  allowedCategories: string[];
  allowedProducts: string[];
  excludedCategories: string[];
  excludedProducts: string[];
}
type PromoType = "percentage" | "flat";

export interface Promotion {
  _id?: string;
  name: string;
  description?: string;
  code?: string;
  type: PromoType;
  value: number;
  minPurchase?: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  stackable?: boolean;
  priority?: number;
  usageLimit?: number | null;
  usageLimitPerUser?: number | null;
  usageCount?: number;
  metadata?: Record<string, any>;
  conditions: PromotionCondition;
  createdAt?: string;
  updatedAt?: string;
}