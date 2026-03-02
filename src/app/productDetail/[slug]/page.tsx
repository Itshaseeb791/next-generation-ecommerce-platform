// // app/productDetail/[slug]/page.tsx
// import { notFound } from 'next/navigation';
// import { getProductBySlug } from '../../lib/productService';
// import { getActivePromotions } from "../../lib/promotionService";
// import { getDiscountedVariants } from "../../lib/PromotionUtils";
// import ProductDetailClient from '../../components/ProductDetailClient';
// import { ProductData } from '../../model/productType';
// import { Promotion } from '../../types/promotiontype';

// type PageProps = {
//   params: { slug: string };
// };

// export default async function ProductDetailPage({ params }: PageProps) {
//   // ✅ Use the plain param value
//   const { slug } = params;

//   const productRaw: ProductData | null = await getProductBySlug(slug);
//   if (!productRaw) return notFound();

//   const promotionsRaw: Promotion[] = await getActivePromotions();

//   const discountedVariants = getDiscountedVariants(productRaw, promotionsRaw);

//   return (
//     <ProductDetailClient
//       product={productRaw}
//       promotions={promotionsRaw}
//       discountedVariants={discountedVariants}
//     />
//   );
// }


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
  params: {
    slug: string;
  };
};

export default async function ProductDetailPage({
  params,
}: PageProps) {
  const { slug } = params;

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

    console.log("related project",relatedProducts)

  return (
    <ProductDetailClient
      product={productRaw}
      promotions={promotionsRaw}
      discountedVariants={discountedVariants}
      relatedProducts={relatedProducts}
    />
  );
}