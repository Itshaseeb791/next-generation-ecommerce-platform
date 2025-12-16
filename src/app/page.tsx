'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useCart } from './context/cartcontext';
import Link from 'next/link';

interface Size {
  size: string;
  stock: number;
}

interface Variant {
  color: string;
  totalStock: number;
  price: number;
  sizes: Size[];
  images: string[];
}

interface Product {
  _id: string;
  name: string;
  description: string;
  slug: string;
  variants: Variant[];
  category: string;
  createdAt: string;
  updatedAt: string;
  isFeatured: boolean;
}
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


export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [sortValue, setSortValue] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);


 
  const productsPerPage = 6;

  const searchParams = useSearchParams();
  const category = searchParams.get('category')?.toLowerCase() || '';

  const search = searchParams.get('search')?.toLowerCase() || '';
  const { fetchCart } = useCart();
  const [loadingProducts, setLoadingProducts] = useState<{ [key: string]: boolean }>({});
  //  const handleClick = () => {
  //   setIsDisabled(true); // disable after click
  // };
  const handleClick = (productId: string) => {
  setLoadingProducts((prev) => ({ ...prev, [productId]: true }));
};


  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const query = new URLSearchParams({
          page: currentPage.toString(),
          limit: productsPerPage.toString(),
          ...(category ? { category } : {}),
          ...(search ? { search } : {}),
          ...(sortValue ? { sort: sortValue } : {}),
        });

        const response = await fetch(`/api/user/productlist?${query.toString()}`, {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }

        const data = await response.json();
        setProducts(data.products);
        setTotalPages(data.totalPages || 1);

        const promotion=await fetch('/api/user/promotion',
          {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },

          }
        )
        if (!promotion.ok) {
          throw new Error('Failed to fetch promotion');
        }
        const promotionData = await promotion.json();
        setPromotions(promotionData.promotion);
        // console.log("promotions", promotions)
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
    fetchCart();
  }, [category, search, sortValue, currentPage]);

function getDiscountedVariants(product: Product, promotions: Promotion[]) {
  return product.variants.map((variant) => {
    let bestDiscountedPrice = variant.price;
    let bestPromotion: string | null = null;

    promotions.forEach((promo) => {
      const conditions = promo.conditions || {};

      const appliesToProduct =
        conditions.appliesToAllProducts ||
        (conditions.allowedProducts?.includes(product._id)) ||
        (conditions.allowedCategories?.includes(product.category));

      const excluded =
        conditions.excludedProducts?.includes(product._id) ||
        conditions.excludedCategories?.includes(product.category);

      if (!appliesToProduct || excluded) return;

      // Apply promotion individually
      let discountedPrice = variant.price;
      if (promo.type === "percentage") {
        discountedPrice = variant.price * (1 - promo.value / 100);
      } else if (promo.type === "flat") {
        discountedPrice = variant.price - promo.value;
      }

      // Choose the best (lowest price)
      if (discountedPrice < bestDiscountedPrice) {
        bestDiscountedPrice = discountedPrice;
        bestPromotion = promo.name;
      }
    });

    return {
      ...variant,
      discountedPrice: Math.max(bestDiscountedPrice, 0),
      appliesPromotion: bestPromotion ? [bestPromotion] : [],
    };
  });
}




  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {category && (
        <div className="text-4xl font-bold text-center my-10 capitalize">
          {category}
        </div>
      )}

      {/* Sort dropdown */}
      <div className="my-4">
        <select
          id="sort"
          value={sortValue}
          onChange={(e) => setSortValue(e.target.value)}
          className="w-52 px-4 py-3 border-2 text-lg font-medium rounded-md dark:bg-gray-800 dark:text-white border-gray-600"
        >
          <option value="">Sort...</option>
          <option value="lowToHigh">Price: Low to High</option>
          <option value="highToLow">Price: High to Low</option>
          <option value="featured">Featured</option>
          <option value="newToOld">Date: New to Old</option>
          <option value="oldToNew">Date: Old to New</option>
        </select>
      </div>

      {loading ? (
        <p className="text-center text-xl font-semibold">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {products.map((product) => {
             const discountedVariants = getDiscountedVariants(product, promotions);
             const cheapestVariant = discountedVariants.reduce((lowest, current) =>
    (current.discountedPrice ?? current.price) < (lowest.discountedPrice ?? lowest.price)
      ? current
      : lowest,
    discountedVariants[0]
  );
return (
  <div
    key={product._id}
    className="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col"
  >
    <div className="relative h-64 w-full">
      <Image
        src={cheapestVariant?.images?.[0] || '/placeholder.png'}
        alt={product.name}
        fill
        style={{ objectFit: 'cover' }}
        priority
      />
    </div>

    <div className="p-5 flex flex-col flex-grow">
      <h2 className="text-xl font-semibold mb-2">{product.name}</h2>
      <p className="text-gray-700 flex-grow line-clamp-3 mb-3">
        {product.description}
      </p>

      {/* ✅ Price Section */}
      <div className="flex flex-col gap-2 mt-auto">
        {/* Discounted vs Original Price */}
        {cheapestVariant.discountedPrice &&
        cheapestVariant.discountedPrice < cheapestVariant.price ? (
          <div>
            <span className="text-xl font-bold text-red-600 mr-2">
              ${cheapestVariant.discountedPrice.toFixed(2)}
            </span>
            <span className="text-sm line-through text-gray-500">
              ${cheapestVariant.price.toFixed(2)}
            </span>
          </div>
        ) : (
          <span className="text-xl font-bold text-blue-600">
            ${cheapestVariant.price.toFixed(2)}
          </span>
        )}

        {/* 🎉 Promotion Badges → moved BELOW price for clarity */}
        {cheapestVariant.appliesPromotion &&
          cheapestVariant.appliesPromotion.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {cheapestVariant.appliesPromotion.map((promo, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold shadow-sm border border-green-300"
                >
                  🎉 {promo}
                </span>
              ))}
            </div>
          )}

        {/* Stock Check */}
        {product.variants.every((variant) => {
          const sizeStocks = variant.sizes || [];
          const total = sizeStocks.reduce((sum, s) => sum + s.stock, 0);
          return total === 0;
        }) && (
          <span className="inline-block bg-red-600 text-white text-xs px-2 py-0.5 rounded mt-1">
            Out of Stock
          </span>
        )}

        {/* CTA Button */}
    <Link
  href={`/productDetail/${product.slug}`}
  onClick={() => handleClick(product._id)}
>
  <button
    className={`mt-3 bg-blue-600 text-white py-2 px-5 rounded-lg transition shadow-md ${
      loadingProducts[product._id]
        ? "opacity-50 cursor-not-allowed"
        : "hover:bg-blue-700 hover:shadow-lg"
    }`}
    disabled={loadingProducts[product._id]}
  >
    {loadingProducts[product._id] ? "Loading..." : "View Details"}
  </button>
</Link>

      </div>
    </div>
  </div>
);

})}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-10">
          <button
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage(1)}
            className={`px-4 py-2 rounded-lg font-medium ${
              currentPage <= 1
                ? 'bg-indigo-200 cursor-not-allowed'
                : 'bg-indigo-500 hover:bg-indigo-600 text-white'
            }`}
          >
            &lt;&lt;
          </button>
          <button
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className={`px-4 py-2 rounded-lg font-medium ${
              currentPage <= 1
                ? 'bg-indigo-200 cursor-not-allowed'
                : 'bg-indigo-500 hover:bg-indigo-600 text-white'
            }`}
          >
            &lt;
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .slice(
              Math.max(currentPage - 3, 0),
              Math.min(currentPage + 2, totalPages)
            )
            .map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`px-4 py-2 rounded-lg font-medium ${
                  page === currentPage
                    ? 'bg-indigo-600 text-white'
                    : 'bg-indigo-200 hover:bg-indigo-300'
                }`}
              >
                {page}
              </button>
            ))}

          <button
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className={`px-4 py-2 rounded-lg font-medium ${
              currentPage >= totalPages
                ? 'bg-indigo-200 cursor-not-allowed'
                : 'bg-indigo-500 hover:bg-indigo-600 text-white'
            }`}
          >
            &gt;
          </button>
          <button
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage(totalPages)}
            className={`px-4 py-2 rounded-lg font-medium ${
              currentPage >= totalPages
                ? 'bg-indigo-200 cursor-not-allowed'
                : 'bg-indigo-500 hover:bg-indigo-600 text-white'
            }`}
          >
            &gt;&gt;
          </button>
        </div>
      )}
    </div>
  );
}
