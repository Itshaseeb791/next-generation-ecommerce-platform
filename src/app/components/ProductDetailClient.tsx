// 'use client';

// import Image from 'next/image';
// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { ProductData } from '../model/productType';
// import { useCart } from '../context/cartcontext';
// import { getUserId } from '../lib/getUserId';
// import { toast } from 'react-toastify';

// export interface PromotionCondition {
//   appliesToAllProducts: boolean;
//   allowedCategories: string[];
//   allowedProducts: string[];
//   excludedCategories: string[];
//   excludedProducts: string[];
// }
// type PromoType = "percentage" | "flat";

// export interface Promotion {
//   _id?: string;
//   name: string;
//   description?: string;
//   code?: string;
//   type: PromoType;
//   value: number;
//   minPurchase?: number;
//   maxDiscount?: number;
//   startDate: string;
//   endDate: string;
//   isActive: boolean;
//   stackable?: boolean;
//   priority?: number;
//   usageLimit?: number | null;
//   usageLimitPerUser?: number | null;
//   usageCount?: number;
//   metadata?: Record<string, any>;
//   conditions: PromotionCondition;
//   createdAt?: string;
//   updatedAt?: string;
// }

// /* ⬇️ NEW: Extend props to accept promotions + discountedVariants */
// interface ProductDetailClientProps {
//   product: ProductData;
//   promotions: Promotion[];
//   discountedVariants: {
//     discountedPrice: number;
//     appliesPromotion: string[];
//     _id: string;
//     color: string;
//     price: number;
//     sizes: { size: string; stock: number }[];
//     images: string[];
//   }[];
// }

// export default function ProductDetailClient({
//   product,
//   promotions,
//   discountedVariants, // ⬅️ NEW
// }: ProductDetailClientProps) {
//   const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
//   const [selectedSize, setSelectedSize] = useState<string | null>(null);
//   const [quantity, setQuantity] = useState<number>(1);
//   const { addToCart } = useCart();
//   const [selectedColor, setSelectedColor] = useState<string | null>(null);
//   const router = useRouter();
//   const [selectedImageIndex, setSelectedImageIndex] = useState(0);
//   const [isDisabled, setIsDisabled] = useState(false);

//   const selectedVariant = discountedVariants[selectedVariantIndex];
// const currentStock =
//   selectedVariant.sizes.find((s) => s.size === selectedSize)?.stock || 0;
//   /* ⬇️ IMPORTANT: Use discountedVariants instead of raw product.variants */
//   // const selectedVariant = discountedVariants[selectedVariantIndex];
//   // const currentStock =
//   //   selectedVariant.sizes.find((s) => s.size === selectedSize)?.stock || 0;
//   const disableActions = !selectedSize || quantity > currentStock;

//   const allImages = discountedVariants
//     .flatMap((variant) => variant.images)
//     .filter((img) => img && img.trim() !== '');

//   const handleAddToCart = async () => {
//     setIsDisabled(true);
//     const userId = await getUserId();
//     if (!userId) {
//       alert('You must be logged in to add items to the cart');
//       router.push('/login');
//       return;
//     }

//     if (!selectedColor || !selectedSize) {
//       alert('Please select color and size');
//       return;
//     }

//     const selectedVariant = discountedVariants[selectedVariantIndex];
//     if (!selectedVariant) {
//       alert('Variant not found');
//       return;
//     }

//     const selectedSizeObject = selectedVariant.sizes.find(
//       (s) => s.size === selectedSize
//     );
//     if (!selectedSizeObject) {
//       alert('Selected size not available in this variant');
//       return;
//     }

//     if (quantity <= 0) {
//       alert('Please select at least 1 item.');
//       return;
//     }
//     if (quantity > selectedSizeObject.stock) {
//       alert(`Only ${selectedSizeObject.stock} items available in selected size`);
//       return;
//     }

//     const cartItem = {
//       userId,
//       productId: product._id,
//       variantId: selectedVariant._id,
//       size: selectedSize,
//       quantity,
//       name: product.name,
//       originalPrice: selectedVariant.price,            // Original price before discount
//   discountedPrice: selectedVariant.discountedPrice, // Price after promotion
//   appliedPromotions: selectedVariant.appliesPromotion,// ⬅️ changed to discountedPrice
//       image:
//         selectedVariant.images?.[selectedImageIndex] ||
//         selectedVariant.images?.[0],
//     };

//     addToCart(cartItem);
//     toast.success('🛒 Item added to cart');
//   };

//   const handleBuyNow = async () => {
//     setIsDisabled(true);
//     const userId = await getUserId();
//     if (!userId) {
//       alert('You must be logged in to add items to the cart');
//       router.push('/login');
//       return;
//     }

//     if (!selectedColor || !selectedSize) {
//       alert('Please select color and size');
//       return;
//     }

//     const selectedVariant = discountedVariants[selectedVariantIndex];
//     if (!selectedVariant) {
//       alert('Variant not found');
//       return;
//     }

//     const selectedSizeObject = selectedVariant.sizes.find(
//       (s) => s.size === selectedSize
//     );
//     if (!selectedSizeObject) {
//       alert('Selected size not available in this variant');
//       return;
//     }

//     if (quantity > selectedSizeObject.stock) {
//       alert(`Only ${selectedSizeObject.stock} items available in selected size`);
//       return;
//     }
//     if (quantity <= 0) {
//       alert('Please select at least 1 item.');
//       return;
//     }

//     const checkoutItem = {
//       productId: product._id,
//       variantId: selectedVariant._id,
//       size: selectedSize,
//       quantity,
//       name: product.name,
//       originalPrice: selectedVariant.price,            // Original price before discount
//   discountedPrice: selectedVariant.discountedPrice, // Price after promotion
//   appliedPromotions: selectedVariant.appliesPromotion,// ⬅️ changed to discountedPrice
//       image:
//         selectedVariant.images?.[selectedImageIndex] ||
//         selectedVariant.images?.[0],
//     };

//     localStorage.setItem('checkoutItem', JSON.stringify([checkoutItem]));
//     sessionStorage.setItem(
//       'prevPage',
//       JSON.stringify({ url: window.location.href, timestamp: Date.now() })
//     );
//     router.push('/checkOut');
//   };

//   return (
//     <div className="min-h-screen bg-gray-100 p-6">
//       <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-2 gap-10">
//         {/* Left: Images */}
//         <div className="flex flex-col md:flex-row gap-4">
//           <div className="flex md:flex-col gap-2">
//             {selectedVariant.images
//               .filter((img) => img && img.trim() !== '')
//               .map((img, idx) => (
//                 <Image
//                   key={idx}
//                   src={img}
//                   alt={`Thumbnail ${idx}`}
//                   width={80}
//                   height={80}
//                   onClick={() => setSelectedImageIndex(idx)}
//                   className={`cursor-pointer border rounded object-cover ${
//                     selectedImageIndex === idx ? 'ring-2 ring-black' : ''
//                   }`}
//                 />
//               ))}
//           </div>
//           <div className="flex-1">
//             {selectedVariant.images[selectedImageIndex] ? (
//               <Image
//                 src={selectedVariant.images[selectedImageIndex]}
//                 alt={product.name}
//                 width={500}
//                 height={500}
//                 className="rounded-lg object-cover w-full"
//               />
//             ) : (
//               <div className="w-full h-[600px] bg-gray-200 flex items-center justify-center rounded-lg">
//                 <span className="text-gray-500">No image available</span>
//               </div>
//             )}
//           </div>
//         </div>

//         {/* Right: Info */}
//         <div className="space-y-5">
//           <h1 className="text-2xl font-bold">{product.name}</h1>
//           <h2 className="text-lg text-gray-700">{product.description}</h2>

// <p className="text-lg font-semibold flex flex-col sm:flex-row sm:items-center gap-2 group">
//   {/* Original Price */}
//   {selectedVariant.discountedPrice < selectedVariant.price && (
//     <span className="line-through text-gray-400 text-base transition-transform duration-300 group-hover:-translate-y-1">
//       Rs. {selectedVariant.price.toLocaleString()}
//     </span>
//   )}

//   {/* Discounted Price */}
//   <span className="text-green-600 text-lg font-bold transition-transform duration-300 group-hover:scale-105">
//     Rs. {selectedVariant.discountedPrice.toLocaleString()}
//   </span>

//   {/* Promotion Names */}
//   {selectedVariant.appliesPromotion.length > 0 && (
//     <span className="ml-2 flex flex-wrap gap-2">
//       {selectedVariant.appliesPromotion.map((promo, idx) => (
//         <span
//           key={idx}
//           className="bg-green-100 text-green-800 text-xs font-medium px-3 py-1 rounded-full 
//                      transition-transform duration-300 hover:scale-110 hover:shadow-lg"
//         >
//           {promo}
//         </span>
//       ))}
//     </span>
//   )}
// </p>


//           <p className="text-sm text-gray-500">
//             Tax included. Shipping calculated at checkout.
//           </p>

//           {/* Colors */}
//           <div>
//             <p className="text-sm font-semibold">Available Colors:</p>
//             <div className="flex gap-2 mt-2">
//               {discountedVariants.map((variant, idx) => (
//                 <div key={idx} className="flex flex-col items-center">
//                   {variant.images?.[0] ? (
//                     <Image
//                       src={variant.images[0]}
//                       alt={variant.color}
//                       width={50}
//                       height={50}
//                       unoptimized
//                       className={`rounded border cursor-pointer ${
//                         selectedVariantIndex === idx
//                           ? 'ring-2 ring-black'
//                           : ''
//                       }`}
//                       onClick={() => {
//                         setSelectedVariantIndex(idx);
//                         setSelectedColor(variant.color);
//                         setSelectedImageIndex(0);
//                         setSelectedSize(null);
//                       }}
//                     />
//                   ) : (
//                     <div className="w-[50px] h-[50px] bg-gray-200 flex items-center justify-center rounded">
//                       <span className="text-xs text-gray-500">No Img</span>
//                     </div>
//                   )}

//                   <span className="text-xs">{variant.color}</span>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Sizes */}
//           <div>
//             <p className="text-sm font-semibold mt-4">Sizes:</p>
//             <div className="flex gap-3 mt-2">
//               {selectedVariant.sizes.map((opt) => (
//                 <button
//                   key={opt.size}
//                   onClick={() => opt.stock > 0 && setSelectedSize(opt.size)}
//                   disabled={opt.stock === 0}
//                   className={`px-4 py-2 border rounded ${
//                     opt.stock === 0
//                       ? 'text-gray-400 bg-gray-100 cursor-not-allowed'
//                       : selectedSize === opt.size
//                       ? 'bg-black text-white'
//                       : 'hover:bg-black hover:text-white'
//                   }`}
//                 >
//                   {opt.size}
//                 </button>
//               ))}
//             </div>
//           </div>

//           {/* Quantity */}
//           <div className="flex items-center gap-4 mt-4">
//             <label htmlFor="qty" className="text-sm font-semibold">
//               Quantity
//             </label>
//             <input
//               id="qty"
//               type="number"
//               min="1"
//               max={currentStock}
//               value={quantity}
//               onChange={(e) => {
//                 const val = Number(e.target.value);
//                 if (val > currentStock) {
//                   alert(`Only ${currentStock} items available`);
//                   return;
//                 }
//                 setQuantity(val);
//               }}
//               className="w-16 border px-2 py-1 rounded"
//             />
//             {selectedSize && (
//               <span className="text-sm text-gray-600">
//                 {currentStock} in stock
//               </span>
//             )}
//           </div>

//           {/* Actions */}
//           <div className="flex flex-col sm:flex-row gap-4 mt-6">
//             <button
//               onClick={handleAddToCart}
//               disabled={disableActions}
//               className={`bg-black text-white py-3 px-6 uppercase tracking-wide transition 
//                 ${
//                   disableActions
//                     ? 'opacity-50 cursor-not-allowed'
//                     : 'hover:opacity-90'
//                 }`}
//             >
//               Add to Cart
//             </button>
//             <button
//               onClick={handleBuyNow}
//               disabled={disableActions}
//               className={`border border-black text-black py-3 px-6 uppercase tracking-wide transition 
//                 ${
//                   disableActions
//                     ? 'opacity-50 cursor-not-allowed'
//                     : 'hover:bg-black hover:text-white'
//                 }`}
//             >
//               Buy it Now
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProductData } from '../model/productType';
import { useCart } from '../context/cartcontext';
import { getUserId } from '../lib/getUserId';
import { toast } from 'react-toastify';
import Link from 'next/link';

export interface PromotionCondition {
  appliesToAllProducts: boolean;
  allowedCategories: string[];
  allowedProducts: string[];
  excludedCategories: string[];
  excludedProducts: string[];
}
type PromoType = 'percentage' | 'flat';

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

interface ProductDetailClientProps {
  product: ProductData;
  promotions: Promotion[];
  discountedVariants: {
    discountedPrice: number;
    appliesPromotion: string[];
    _id: string;
    color: string;
    price: number;
    sizes: { size: string; stock: number }[];
    images: string[];
  }[];
  relatedProducts?: ProductData[]; // ✅ Added related products
}

export default function ProductDetailClient({
  product,
  promotions,
  discountedVariants,
  relatedProducts = [],
}: ProductDetailClientProps) {
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [isDisabled, setIsDisabled] = useState(false);

  const router = useRouter();
  const { addToCart } = useCart();

  const selectedVariant = discountedVariants[selectedVariantIndex];
  const currentStock =
    selectedVariant.sizes.find((s) => s.size === selectedSize)?.stock || 0;
  const disableActions = !selectedSize || quantity > currentStock;

  const handleAddToCart = async () => {
    setIsDisabled(true);
    const userId = await getUserId();
    if (!userId) {
      router.push('/login');
      return;
    }
    if (!selectedColor || !selectedSize) {
      alert('Please select color and size');
      return;
    }

    const selectedSizeObject = selectedVariant.sizes.find(
      (s) => s.size === selectedSize
    );
    if (!selectedSizeObject) return;

    const cartItem = {
      userId,
      productId: product._id,
      variantId: selectedVariant._id,
      size: selectedSize,
      quantity,
      name: product.name,
      originalPrice: selectedVariant.price,
      discountedPrice: selectedVariant.discountedPrice,
      appliedPromotions: selectedVariant.appliesPromotion,
      image:
        selectedVariant.images?.[selectedImageIndex] ||
        selectedVariant.images?.[0],
    };
    addToCart(cartItem);
    toast.success('🛒 Item added to cart');
  };

  const handleBuyNow = async () => {
    setIsDisabled(true);
    const userId = await getUserId();
    if (!userId) {
      router.push('/login');
      return;
    }
    if (!selectedColor || !selectedSize) {
      alert('Please select color and size');
      return;
    }

    const selectedSizeObject = selectedVariant.sizes.find(
      (s) => s.size === selectedSize
    );
    if (!selectedSizeObject) return;

    const checkoutItem = {
      productId: product._id,
      variantId: selectedVariant._id,
      size: selectedSize,
      quantity,
      name: product.name,
      originalPrice: selectedVariant.price,
      discountedPrice: selectedVariant.discountedPrice,
      appliedPromotions: selectedVariant.appliesPromotion,
      image:
        selectedVariant.images?.[selectedImageIndex] ||
        selectedVariant.images?.[0],
    };
    localStorage.setItem('checkoutItem', JSON.stringify([checkoutItem]));
    sessionStorage.setItem(
      'prevPage',
      JSON.stringify({ url: window.location.href, timestamp: Date.now() })
    );
    router.push('/checkOut');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Left: Images */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex md:flex-col gap-2">
            {selectedVariant.images
              .filter((img) => img && img.trim() !== '')
              .map((img, idx) => (
                <Image
                  key={idx}
                  src={img}
                  alt={`Thumbnail ${idx}`}
                  width={80}
                  height={80}
                  onClick={() => setSelectedImageIndex(idx)}
                  className={`cursor-pointer border rounded object-cover ${
                    selectedImageIndex === idx ? 'ring-2 ring-black' : ''
                  }`}
                />
              ))}
          </div>
          <div className="flex-1">
            {selectedVariant.images[selectedImageIndex] ? (
              <Image
                src={selectedVariant.images[selectedImageIndex]}
                alt={product.name}
                width={500}
                height={500}
                className="rounded-lg object-cover w-full"
              />
            ) : (
              <div className="w-full h-[600px] bg-gray-200 flex items-center justify-center rounded-lg">
                <span className="text-gray-500">No image available</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Info */}
        <div className="space-y-5">
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <h2 className="text-lg text-gray-700">{product.description}</h2>
          <p className="text-lg font-semibold">
            Rs. {selectedVariant.discountedPrice.toLocaleString()}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-6">
            <button
              onClick={handleAddToCart}
              disabled={disableActions}
              className={`bg-black text-white py-3 px-6 uppercase tracking-wide transition ${
                disableActions ? 'opacity-50 cursor-not-allowed' : 'hover:opacity-90'
              }`}
            >
              Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              disabled={disableActions}
              className={`border border-black text-black py-3 px-6 uppercase tracking-wide transition ${
                disableActions ? 'opacity-50 cursor-not-allowed' : 'hover:bg-black hover:text-white'
              }`}
            >
              Buy it Now
            </button>
          </div>
        </div>
      </div>

      {/* RELATED PRODUCTS */}
{/* RELATED PRODUCTS */}
{Array.isArray(relatedProducts) && relatedProducts.length > 0 && (
  <section className="max-w-7xl mx-auto px-4 pb-20 mt-10">
    <h2 className="text-2xl font-semibold mb-6">Related Products</h2>

    {/* Carousel on mobile, grid on desktop */}
    <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory scrollbar-hide md:grid md:grid-cols-3 lg:grid-cols-5 md:gap-6">
      {relatedProducts.map((item) => {
        const variant = item.variants[0];
        const hasDiscount =
          variant.discountedPrice && variant.discountedPrice < variant.price;

        return (
          <Link
            key={item._id}
            href={`/productDetail/${item.slug || item._id}`}
            className="group flex-shrink-0 w-64 md:w-auto snap-start"
          >
            <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100 shadow-sm hover:shadow-lg transition-shadow duration-300">
              <Image
                src={variant.images[0]}
                alt={item.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {hasDiscount && (
                <span className="absolute top-2 left-2 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded">
                  {Math.round(
                    ((variant.price - variant.discountedPrice) / variant.price) *
                      100
                  )}
                  % OFF
                </span>
              )}
            </div>

            <div className="mt-3 space-y-1">
              <p className="text-sm font-medium line-clamp-1">{item.name}</p>

              <div className="flex items-center gap-2">
                {hasDiscount && (
                  <span className="text-gray-400 line-through text-xs">
                    Rs. {variant.price.toLocaleString()}
                  </span>
                )}

              </div>
            </div>
          </Link>
        );
      })}
    </div>
  </section>
)}
    </div>
  );
}