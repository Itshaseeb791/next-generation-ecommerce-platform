import { ProductData } from "../model/productType"; 
import { Promotion } from "../types/promotiontype";

export function getDiscountedVariants(product: ProductData, promotions: Promotion[]) {
  return product.variants.map((variant) => {
    // Find the best promotion for this variant
    const bestPromotion = promotions.reduce<Promotion | null>((best, promo) => {
      const conditions = promo.conditions || {};

      // ✅ Check applicability (skip excluded properly)
      const isExcluded =
        conditions.excludedProducts?.includes(product._id) ||
        conditions.excludedCategories?.includes(product.category ?? "");
      if (isExcluded) return best;

      const isAllowed =
        conditions.appliesToAllProducts ||
        conditions.allowedProducts?.includes(product._id) ||
        conditions.allowedCategories?.includes(product.category ?? "");
      if (!isAllowed) return best;

      // ✅ Calculate discounted price with this promo
      let discountedPrice = variant.price;
      if (promo.type === "percentage") {
        discountedPrice = variant.price * (1 - promo.value / 100);
      } else if (promo.type === "flat") {
        discountedPrice = variant.price - promo.value;
      }

      // ✅ Compare against best
      if (!best) return promo;
      const bestDiscountedPrice =
        best.type === "percentage"
          ? variant.price * (1 - best.value / 100)
          : variant.price - best.value;

      return discountedPrice < bestDiscountedPrice ? promo : best;
    }, null);

    // ✅ Apply best promotion if found
    let finalPrice = variant.price;
    let appliesPromotion: string[] = [];

    if (bestPromotion) {
      if (bestPromotion.type === "percentage") {
        finalPrice = variant.price * (1 - bestPromotion.value / 100);
      } else if (bestPromotion.type === "flat") {
        finalPrice = variant.price - bestPromotion.value;
      }
      appliesPromotion = [bestPromotion.name]; // ✅ no more "never" error
    }

    return {
      ...variant,
      discountedPrice: Math.max(finalPrice, 0),
      appliesPromotion,
    };
  });
}
