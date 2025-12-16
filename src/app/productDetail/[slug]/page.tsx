import { getProductBySlug } from '../../lib/productService';
import { notFound } from 'next/navigation';
import { ProductData } from '../../model/productType';
import { getActivePromotions } from "../../lib/promotionService";
import ProductDetailClient from '../../components/ProductDetailClient';
import NavBar from '../../components/NavBar';
import { getDiscountedVariants } from "../../lib/PromotionUtils";
import { Promotion } from '../../types/promotiontype';
// app/productDetail/[slug]/page.tsx


export default async function ProductDetailPage({ params }: { params: { slug: string } }) {
   const productRaw: ProductData | null = await getProductBySlug(params.slug);
  if (!productRaw) return notFound();

  const promotionsRaw = await getActivePromotions();

  // 🔹 Quick serialization
  const product: ProductData = JSON.parse(JSON.stringify(productRaw));
  const promotions: Promotion[] = JSON.parse(JSON.stringify(promotionsRaw));;
  // Apply the same discount logic from listing page
  const discountedVariants = getDiscountedVariants(product, promotions);
console.log("discounted " ,discountedVariants)
console.log("promotions" , promotions)
  return (
    <ProductDetailClient 
      product={product} 
      promotions={promotions} 
      discountedVariants={discountedVariants} // 👈 send discounted variants directly
    />
  );
}