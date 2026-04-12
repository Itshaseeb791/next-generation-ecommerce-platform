import { notFound } from "next/navigation";
import {
  getProductBySlug,
  getRelatedProducts,
} from "../../lib/productService";
import { getActivePromotions } from "../../lib/promotionService";
import { getDiscountedVariants } from "../../lib/PromotionUtils";
import ProductDetailClient from "../../components/ProductDetailClient";
import type { ProductData } from "../../model/productType";
import type { Promotion } from "../../types/promotiontype";

type PageProps = {
  params: Promise<{   // ← Promise wrapping
    slug: string;
  }>;
};

export default async function ProductDetailPage({
  params,
}: PageProps) {
  const { slug } = await params;   // ← await here

  const productRaw: ProductData | null =
    await getProductBySlug(slug);

  if (!productRaw) return notFound();

  const promotionsRaw: Promotion[] =
    await getActivePromotions();

  const discountedVariants = getDiscountedVariants(
    productRaw,
    promotionsRaw
  );

  const relatedProducts: ProductData[] =
    await getRelatedProducts(productRaw.tags, productRaw._id);

  console.log("related project", relatedProducts);

  return (
    <ProductDetailClient
      product={productRaw}
      promotions={promotionsRaw}
      discountedVariants={discountedVariants}
      relatedProducts={relatedProducts}
    />
  );
}