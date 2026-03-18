'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { useCart } from './context/cartcontext';
import Link from 'next/link';
import { HeroSectionOne } from './components/HeroSectionOne';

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

  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);


 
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

  useEffect(() => {
  const fetchRecommendations = async () => {
    try {
      setLoadingRecommendations(true);

      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch recommendations');
      }

      const data = await response.json();
      console.log("data found in page",data.recommendations)
      setRecommendedProducts(data.recommendations || []);
    } catch (error) {
      console.error('Recommendation error:', error);
    } finally {
      setLoadingRecommendations(false);
    }
  };

  fetchRecommendations();
}, []);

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
 <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
    <HeroSectionOne />

  {/* ================= RECOMMENDED SECTION ================= */}
    {recommendedProducts.length > 0 && (
      <section className="max-w-7xl mx-auto px-6 mt-20">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Recommended For You
          </h2>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-gray-300 to-transparent ml-6" />
        </div>

        {loadingRecommendations ? (
          <div className="flex gap-6 overflow-x-auto pb-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="min-w-[260px] h-80 bg-gray-200/60 dark:bg-gray-700/40 
                rounded-2xl animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="flex gap-8 overflow-x-auto pb-4">
            {recommendedProducts.map((product: any) => (
              <Link
                key={product._id}
                href={`/productDetail/${product.slug}`}
                className="min-w-[260px] group bg-white/70 dark:bg-gray-800/60 
                backdrop-blur-xl border border-gray-200/60 dark:border-gray-700
                rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-500 p-5"
              >
                <div className="relative h-52 w-full mb-5 overflow-hidden rounded-xl">
                  <Image
                    src={product?.image || "/placeholder.png"}
                    alt={product.name}
                    fill
                    className="object-cover group-hover:scale-110 transition duration-700"
                  />
                </div>

                <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1">
                  {product.name}
                </h3>

                <p className="text-indigo-600 font-semibold mt-2">
                  Rs {product.originalPrice.toFixed(2)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    )}

    {/* ================= CATEGORY TITLE ================= */}
    {category && (
      <div className="text-center my-16">
        <h1 className="text-5xl font-extrabold capitalize tracking-tight 
        bg-gradient-to-r from-indigo-600 to-purple-600 
        bg-clip-text text-transparent">
          {category}
        </h1>
      </div>
    )}

 {/* ================= SORT DROPDOWN ================= */}
    <div className="flex justify-center mb-12">
      <select
        value={sortValue}
        onChange={(e) => setSortValue(e.target.value)}
        className="w-60 px-5 py-3 rounded-2xl border 
        bg-white dark:bg-gray-800
        border-gray-300 dark:border-gray-700
        shadow-sm focus:ring-2 focus:ring-indigo-500
        font-medium transition"
      >
        <option value="">Sort Products</option>
        <option value="lowToHigh">Price: Low to High</option>
        <option value="highToLow">Price: High to Low</option>
        <option value="featured">Featured</option>
        <option value="newToOld">Newest</option>
        <option value="oldToNew">Oldest</option>
      </select>
    </div>

    {loading ? (
      <div className="flex flex-col justify-center items-center py-24 gap-4">
          <div className="w-14 h-14 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Loading products...
          </span>
        </div>
    ) : (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 
      gap-10 max-w-7xl mx-auto px-6 pb-16">
        {products.map((product) => {
          const discountedVariants = getDiscountedVariants(product, promotions);

          const cheapestVariant = discountedVariants.reduce(
            (lowest, current) =>
              (current.discountedPrice ?? current.price) <
              (lowest.discountedPrice ?? lowest.price)
                ? current
                : lowest,
            discountedVariants[0]
          );

          return (
            <div
              key={product._id}
              className="group bg-white dark:bg-gray-800 rounded-2xl 
              shadow-sm hover:shadow-2xl 
              transition-all duration-300 
              overflow-hidden flex flex-col"
            >
              {/* Image */}
              <div className="relative h-72 w-full overflow-hidden">
                <Image
                  src={cheapestVariant?.images?.[0] || "/placeholder.png"}
                  alt={product.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                  priority
                />
              </div>

              {/* Content */}
              <div className="p-6 flex flex-col flex-grow">
                <h2 className="text-lg font-semibold mb-2 text-gray-800 dark:text-white line-clamp-1">
                  {product.name}
                </h2>

                <p className="text-gray-500 dark:text-gray-400 text-sm flex-grow line-clamp-3 mb-4 leading-relaxed">
                  {product.description}
                </p>

                {/* Price Section */}
                <div className="flex flex-col gap-3 mt-auto">
                  {cheapestVariant.discountedPrice &&
                  cheapestVariant.discountedPrice < cheapestVariant.price ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xl font-bold text-red-600">
                        Rs{cheapestVariant.discountedPrice.toFixed(2)}
                      </span>
                      <span className="text-sm line-through text-gray-400">
                        Rs{cheapestVariant.price.toFixed(2)}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xl font-bold text-indigo-600">
                      Rs {cheapestVariant.price.toFixed(2)}
                    </span>
                  )}

                  {/* Promotion Badges */}
                  {cheapestVariant.appliesPromotion &&
                    cheapestVariant.appliesPromotion.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {cheapestVariant.appliesPromotion.map((promo, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center px-3 py-1 
                            rounded-full bg-emerald-100 text-emerald-700 
                            text-xs font-semibold"
                          >
                            🎉 {promo}
                          </span>
                        ))}
                      </div>
                    )}

                  {/* Stock Check */}
                  {product.variants.every((variant) => {
                    const sizeStocks = variant.sizes || [];
                    const total = sizeStocks.reduce(
                      (sum, s) => sum + s.stock,
                      0
                    );
                    return total === 0;
                  }) && (
                    <span className="inline-block bg-red-500 text-white text-xs px-3 py-1 rounded-full w-fit">
                      Out of Stock
                    </span>
                  )}

                  {/* CTA Button */}
                  <Link
                    href={`/productDetail/${product.slug}`}
                    onClick={() => handleClick(product._id)}
                  >
                    <button
                      className={`mt-4 w-full py-3 rounded-xl font-medium 
                      transition-all duration-300
                      ${
                        loadingProducts[product._id]
                          ? "bg-gray-400 cursor-not-allowed"
                          : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg text-white"
                      }`}
                      disabled={loadingProducts[product._id]}
                    >
                      {loadingProducts[product._id]
                        ? "Loading..."
                        : "View Details"}
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    )}

  {/* ================= PREMIUM PAGINATION ================= */}
    {totalPages > 1 && (
      <div className="flex flex-wrap justify-center items-center gap-3 pb-20">
        {[1, "<<"].includes(currentPage) && null}
        
        <button
          disabled={currentPage <= 1}
          onClick={() => setCurrentPage(1)}
          className="px-4 py-2 rounded-xl border bg-white hover:bg-gray-100 transition"
        >
          ⏮
        </button>

        <button
          disabled={currentPage <= 1}
          onClick={() => setCurrentPage((p) => p - 1)}
          className="px-4 py-2 rounded-xl border bg-white hover:bg-gray-100 transition"
        >
          ←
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
              className={`px-4 py-2 rounded-xl font-medium transition
              ${
                page === currentPage
                  ? "bg-indigo-600 text-white shadow-md"
                  : "bg-gray-100 hover:bg-gray-200"
              }`}
            >
              {page}
            </button>
          ))}

        <button
          disabled={currentPage >= totalPages}
          onClick={() => setCurrentPage((p) => p + 1)}
          className="px-4 py-2 rounded-xl border bg-white hover:bg-gray-100 transition"
        >
          →
        </button>

        <button
          disabled={currentPage >= totalPages}
          onClick={() => setCurrentPage(totalPages)}
          className="px-4 py-2 rounded-xl border bg-white hover:bg-gray-100 transition"
        >
          ⏭
        </button>
      </div>
    )}
    </div>
  );
}
