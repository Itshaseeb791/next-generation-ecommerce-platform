'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useSearchParams, useRouter } from 'next/navigation';
import { useCart } from './context/cartcontext';
import Link from 'next/link';
import { HeroSectionOne } from './components/HeroSectionOne';
import { Suspense } from 'react';

interface Size { size: string; stock: number; }
interface Variant { color: string; totalStock: number; price: number; sizes: Size[]; images: string[]; }
interface Product { _id: string; name: string; description: string; slug: string; variants: Variant[]; category: string; createdAt: string; updatedAt: string; isFeatured: boolean; }
export interface PromotionCondition { appliesToAllProducts: boolean; allowedCategories: string[]; allowedProducts: string[]; excludedCategories: string[]; excludedProducts: string[]; }
type PromoType = "percentage" | "flat";
export interface Promotion { _id?: string; name: string; description?: string; code?: string; type: PromoType; value: number; minPurchase?: number; maxDiscount?: number; startDate: string; endDate: string; isActive: boolean; stackable?: boolean; priority?: number; usageLimit?: number | null; usageLimitPerUser?: number | null; usageCount?: number; metadata?: Record<string, any>; conditions: PromotionCondition; createdAt?: string; updatedAt?: string; }

// ── FILTER TYPES ──
interface Filters {
  category: string;
  priceMin: number;
  priceMax: number;
  sizes: string[];
  colors: string[];
  sort: string;
  inStockOnly: boolean;
}

const DEFAULT_FILTERS: Filters = {
  category: '',
  priceMin: 0,
  priceMax: 100000,
  sizes: [],
  colors: [],
  sort: '',
  inStockOnly: false,
};

const CATEGORIES = ['Men', 'Women', 'Accessories'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const COLORS = [
  { name: 'Black', hex: '#1a1a1a' },
  { name: 'White', hex: '#f5f5f5' },
  { name: 'Red', hex: '#e53e3e' },
  { name: 'Blue', hex: '#3182ce' },
  { name: 'Green', hex: '#38a169' },
  { name: 'Gray', hex: '#718096' },
  { name: 'Orange', hex: '#ff4500' },
  { name: 'Navy', hex: '#1a365d' },
];
const SORT_OPTIONS = [
  { value: 'lowToHigh', label: 'Price: Low → High' },
  { value: 'highToLow', label: 'Price: High → Low' },
  { value: 'featured', label: 'Featured' },
  { value: 'newToOld', label: 'Newest First' },
  { value: 'oldToNew', label: 'Oldest First' },
];

// ── DROPDOWN PANEL ──
function FilterDropdown({
  label,
  active,
  count,
  children,
  onClear,
}: {
  label: string;
  active: boolean;
  count?: number;
  children: React.ReactNode;
  onClear?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative flex-shrink-0">
      <button
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-md text-[12px] font-bold tracking-[1px] uppercase border transition-all cursor-pointer bg-transparent
          ${active
            ? 'border-[#ff4500] text-[#ff4500] bg-[rgba(255,69,0,0.08)]'
            : 'border-white/[0.1] text-white/50 hover:border-white/25 hover:text-white/80'
          }`}
      >
        {label}
        {count !== undefined && count > 0 && (
          <span className="bg-[#ff4500] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none">
            {count}
          </span>
        )}
        <svg
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          width="10" height="10" viewBox="0 0 10 10" fill="none"
        >
          <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 z-50 bg-[#111] border border-[rgba(255,69,0,0.2)] rounded-lg shadow-2xl shadow-black/60 p-4 min-w-[220px]">
          {children}
          {onClear && active && (
            <button
              onClick={() => { onClear(); setOpen(false); }}
              className="mt-3 w-full text-center text-[11px] font-bold tracking-[1px] uppercase text-white/30 hover:text-[#ff4500] transition-colors bg-transparent border-none cursor-pointer py-1"
            >
              Clear
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ── PRICE RANGE SLIDER ──
function PriceRangeSlider({
  min, max, value, onChange,
}: {
  min: number; max: number;
  value: [number, number];
  onChange: (val: [number, number]) => void;
}) {
  const pct = (v: number) => ((v - min) / (max - min)) * 100;

  return (
    <div className="w-full px-1">
      <div className="flex justify-between mb-3">
        <span className="text-[#ff4500] text-[13px] font-bold">Rs {value[0].toLocaleString()}</span>
        <span className="text-[#ff4500] text-[13px] font-bold">Rs {value[1].toLocaleString()}</span>
      </div>
      <div className="relative h-1.5 bg-white/10 rounded-full mb-4">
        <div
          className="absolute h-full bg-[#ff4500] rounded-full"
          style={{ left: `${pct(value[0])}%`, right: `${100 - pct(value[1])}%` }}
        />
        <input
          type="range" min={min} max={max} step={500} value={value[0]}
          onChange={(e) => { const v = Math.min(+e.target.value, value[1] - 500); onChange([v, value[1]]); }}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
          style={{ zIndex: value[0] > max - 500 ? 5 : 3 }}
        />
        <input
          type="range" min={min} max={max} step={500} value={value[1]}
          onChange={(e) => { const v = Math.max(+e.target.value, value[0] + 500); onChange([value[0], v]); }}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
          style={{ zIndex: 4 }}
        />
        <div
          className="absolute w-4 h-4 bg-[#ff4500] border-2 border-[#080808] rounded-full -translate-y-1/2 top-1/2 -translate-x-1/2 pointer-events-none"
          style={{ left: `${pct(value[0])}%` }}
        />
        <div
          className="absolute w-4 h-4 bg-[#ff4500] border-2 border-[#080808] rounded-full -translate-y-1/2 top-1/2 -translate-x-1/2 pointer-events-none"
          style={{ left: `${pct(value[1])}%` }}
        />
      </div>
    </div>
  );
}

 function HomePageContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [recommendedProducts, setRecommendedProducts] = useState<Product[]>([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState<{ [key: string]: boolean }>({});
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const productsPerPage = 6;

  const searchParams = useSearchParams();
  const router = useRouter();
  const search = searchParams.get('search')?.toLowerCase() || '';
  const { fetchCart } = useCart();

  // Sync category from URL into filters
  useEffect(() => {
    const urlCategory = searchParams.get('category')?.toLowerCase() || '';
    if (urlCategory) setFilters((f) => ({ ...f, category: urlCategory }));
  }, [searchParams]);

  const updateFilter = <K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters((f) => ({ ...f, [key]: value }));
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
    router.push('/');
  };

  const activeFilterCount = [
    filters.category !== '',
    filters.priceMin > 0 || filters.priceMax < 100000,
    filters.sizes.length > 0,
    filters.colors.length > 0,
    filters.sort !== '',
    filters.inStockOnly,
  ].filter(Boolean).length;

  const toggleArrayFilter = (key: 'sizes' | 'colors', value: string) => {
    setFilters((f) => ({
      ...f,
      [key]: f[key].includes(value) ? f[key].filter((v) => v !== value) : [...f[key], value],
    }));
    setCurrentPage(1);
  };
  

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const query = new URLSearchParams({
          page: currentPage.toString(),
          limit: productsPerPage.toString(),
          ...(filters.category ? { category: filters.category } : {}),
          ...(search ? { search } : {}),
          ...(filters.sort ? { sort: filters.sort } : {}),
          ...(filters.priceMin > 0 ? { priceMin: filters.priceMin.toString() } : {}),
          ...(filters.priceMax < 100000 ? { priceMax: filters.priceMax.toString() } : {}),
          ...(filters.sizes.length > 0 ? { sizes: filters.sizes.join(',') } : {}),
          ...(filters.colors.length > 0 ? { colors: filters.colors.join(',') } : {}),
          ...(filters.inStockOnly ? { inStock: 'true' } : {}),
        });
        const response = await fetch(`/api/user/productlist?${query.toString()}`, {
          method: 'GET', headers: { 'Content-Type': 'application/json' },
        });
        if (!response.ok) throw new Error('Failed to fetch products');
        const data = await response.json();

        // Client-side price filter fallback
        let filtered = data.products as Product[];
        if (filters.inStockOnly) {
          filtered = filtered.filter((p) =>
            p.variants.some((v) => (v.sizes || []).reduce((s, sz) => s + sz.stock, 0) > 0)
          );
        }
        setProducts(filtered);
        setTotalPages(data.totalPages || 1);

        const promoRes = await fetch('/api/user/promotion', { method: 'GET', headers: { 'Content-Type': 'application/json' } });
        if (!promoRes.ok) throw new Error('Failed to fetch promotion');
        const promotionData = await promoRes.json();
        setPromotions(promotionData.promotion);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
    fetchCart();
  }, [filters, search, currentPage]);

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoadingRecommendations(true);
        const response = await fetch('/api/recommendations', { method: 'POST', headers: { 'Content-Type': 'application/json' } });
        if (!response.ok) throw new Error('Failed to fetch recommendations');
        const data = await response.json();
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
          conditions.allowedProducts?.includes(product._id) ||
          conditions.allowedCategories?.includes(product.category);
        const excluded =
          conditions.excludedProducts?.includes(product._id) ||
          conditions.excludedCategories?.includes(product.category);
        if (!appliesToProduct || excluded) return;
        let discountedPrice = variant.price;
        if (promo.type === 'percentage') discountedPrice = variant.price * (1 - promo.value / 100);
        else if (promo.type === 'flat') discountedPrice = variant.price - promo.value;
        if (discountedPrice < bestDiscountedPrice) {
          bestDiscountedPrice = discountedPrice;
          bestPromotion = promo.name;
        }
      });
      return { ...variant, discountedPrice: Math.max(bestDiscountedPrice, 0), appliesPromotion: bestPromotion ? [bestPromotion] : [] };
    });
  }
  const handleClick = (productId: string) => {
    setLoadingProducts((prev) => ({ ...prev, [productId]: true }));
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;600;700&display=swap');
        @keyframes spin-slow { to { transform: rotate(360deg); } }
        @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        @keyframes slide-down { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
        .skeleton { background: linear-gradient(90deg,hsla(0, 0%, 100%, 0.04) 25%,rgba(255,69,0,0.06) 50%,rgba(255,255,255,0.04) 75%); background-size:400px 100%; animation:shimmer 1.5s infinite; }
        .card-img { transition: transform 0.6s cubic-bezier(0.16,1,0.3,1); }
        .product-card:hover .card-img { transform: scale(1.07); }
        .page-btn { transition: all 0.2s; }
        .page-btn:hover:not(:disabled) { border-color: rgba(255,69,0,0.5); color: #ff4500; }
        .page-btn:disabled { opacity: 0.3; cursor: not-allowed; }
        .rec-card { transition: transform 0.3s ease; }
        .rec-card:hover { transform: translateY(-4px); }
        .filter-bar { animation: slide-down 0.3s ease; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance:none; width:16px; height:16px; border-radius:50%; background:#ff4500; cursor:pointer; }
        input[type=range]::-moz-range-thumb { width:16px; height:16px; border-radius:50%; background:#ff4500; cursor:pointer; border:none; }
        .active-chip { animation: slide-down 0.2s ease; }
        .mobile-drawer { transition: transform 0.35s cubic-bezier(0.16,1,0.3,1); }
      `}</style>

      <div className="min-h-screen bg-[#080808]" style={{ fontFamily: "'Barlow', sans-serif" }}>
        <HeroSectionOne />

        {/* ── RECOMMENDED SECTION ── */}
        {(recommendedProducts.length > 0 || loadingRecommendations) && (
          <section className="max-w-7xl mx-auto px-5 sm:px-8 mt-20">
            <div className="flex items-center gap-5 mb-10">
              <div>
                <p className="text-[#ff4500] text-[11px] font-bold tracking-[2px] uppercase mb-1">Picked For You</p>
                <h2 className="text-white text-3xl sm:text-4xl" style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '1px' }}>
                  Recommended
                </h2>
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-[rgba(255,69,0,0.4)] to-transparent" />
            </div>
            {loadingRecommendations ? (
              <div className="flex gap-5 overflow-x-auto pb-4">
                {[...Array(4)].map((_, i) => <div key={i} className="skeleton min-w-[240px] h-72 rounded-lg flex-shrink-0" />)}
              </div>
            ) : (
              <div className="flex gap-5 overflow-x-auto pb-4" style={{ scrollbarWidth: 'none' }}>
                {recommendedProducts.map((product: any) => (
                  <Link key={product._id} href={`/productDetail/${product.slug}`}
                    className="rec-card min-w-[230px] flex-shrink-0 bg-[#111] border border-white/[0.07] hover:border-[rgba(255,69,0,0.4)] rounded-lg overflow-hidden no-underline group">
                    <div className="relative h-48 w-full overflow-hidden">
                      <Image src={product?.image || '/placeholder.png'} alt={product.name} fill className="object-cover card-img" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    </div>
                    <div className="p-4">
                      <h3 className="text-white text-[14px] font-semibold line-clamp-1 mb-1">{product.name}</h3>
                      <p className="text-[#ff4500] text-[16px]" style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '1px' }}>
                        Rs {product.originalPrice.toFixed(2)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ════════════════════════════════════════
            FILTER BAR
        ════════════════════════════════════════ */}
        <div className="sticky top-16 z-40 bg-[#080808]/95 backdrop-blur-xl border-b border-[rgba(255,69,0,0.1)] mt-16">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3">

            {/* Desktop filter bar */}
            <div className="hidden md:flex items-center gap-2 flex-wrap">

              {/* Label */}
              <span className="text-white/25 text-[11px] font-bold tracking-[2px] uppercase mr-2 flex-shrink-0">
                Filter
              </span>

              {/* ── Category ── */}
              <FilterDropdown
                label="Category"
                active={filters.category !== ''}
                count={filters.category ? 1 : 0}
                onClear={() => updateFilter('category', '')}
              >
                <div className="flex flex-col gap-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => updateFilter('category', filters.category === cat.toLowerCase() ? '' : cat.toLowerCase())}
                      className={`text-left px-3 py-2 rounded-md text-[12px] font-semibold tracking-[1px] uppercase transition-all bg-transparent border-none cursor-pointer
                        ${filters.category === cat.toLowerCase()
                          ? 'bg-[rgba(255,69,0,0.15)] text-[#ff4500]'
                          : 'text-white/50 hover:text-white hover:bg-white/[0.05]'
                        }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </FilterDropdown>

              {/* ── Price ── */}
              <FilterDropdown
                label="Price"
                active={filters.priceMin > 0 || filters.priceMax < 100000}
                onClear={() => {
                  updateFilter('priceMin', 0);
                  updateFilter('priceMax', 100000);
                }}
              >
                <div className="w-[240px]">
                  <PriceRangeSlider
                    min={0} max={100000}
                    value={[filters.priceMin, filters.priceMax]}
                    onChange={([min, max]) => setFilters((f) => ({ ...f, priceMin: min, priceMax: max }))}
                  />
                  <div className="flex gap-2 mt-2">
                    <button onClick={() => setFilters((f) => ({ ...f, priceMin: 0, priceMax: 5000 }))}
                      className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-[1px] rounded-sm border transition-all bg-transparent cursor-pointer ${filters.priceMax === 5000 && filters.priceMin === 0 ? 'border-[#ff4500] text-[#ff4500]' : 'border-white/10 text-white/30 hover:border-white/25'}`}>
                      Under 5K
                    </button>
                    <button onClick={() => setFilters((f) => ({ ...f, priceMin: 5000, priceMax: 20000 }))}
                      className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-[1px] rounded-sm border transition-all bg-transparent cursor-pointer ${filters.priceMin === 5000 && filters.priceMax === 20000 ? 'border-[#ff4500] text-[#ff4500]' : 'border-white/10 text-white/30 hover:border-white/25'}`}>
                      5K–20K
                    </button>
                    <button onClick={() => setFilters((f) => ({ ...f, priceMin: 20000, priceMax: 100000 }))}
                      className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-[1px] rounded-sm border transition-all bg-transparent cursor-pointer ${filters.priceMin === 20000 ? 'border-[#ff4500] text-[#ff4500]' : 'border-white/10 text-white/30 hover:border-white/25'}`}>
                      20K+
                    </button>
                  </div>
                </div>
              </FilterDropdown>

              {/* ── Size ── */}
              <FilterDropdown
                label="Size"
                active={filters.sizes.length > 0}
                count={filters.sizes.length}
                onClear={() => updateFilter('sizes', [])}
              >
                <div className="grid grid-cols-3 gap-1.5">
                  {SIZES.map((size) => (
                    <button
                      key={size}
                      onClick={() => toggleArrayFilter('sizes', size)}
                      className={`py-2 text-[11px] font-bold tracking-[1px] uppercase rounded-sm border transition-all bg-transparent cursor-pointer
                        ${filters.sizes.includes(size)
                          ? 'border-[#ff4500] text-[#ff4500] bg-[rgba(255,69,0,0.1)]'
                          : 'border-white/10 text-white/40 hover:border-white/25 hover:text-white'
                        }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </FilterDropdown>

              {/* ── Color ── */}
              <FilterDropdown
                label="Color"
                active={filters.colors.length > 0}
                count={filters.colors.length}
                onClear={() => updateFilter('colors', [])}
              >
                <div className="grid grid-cols-4 gap-2">
                  {COLORS.map(({ name, hex }) => (
                    <button
                      key={name}
                      onClick={() => toggleArrayFilter('colors', name.toLowerCase())}
                      title={name}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-md border transition-all bg-transparent cursor-pointer
                        ${filters.colors.includes(name.toLowerCase())
                          ? 'border-[#ff4500]'
                          : 'border-transparent hover:border-white/15'
                        }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full border border-white/10 flex-shrink-0"
                        style={{ background: hex }}
                      />
                      <span className="text-[9px] font-semibold text-white/40 uppercase tracking-[0.5px]">{name}</span>
                    </button>
                  ))}
                </div>
              </FilterDropdown>

              {/* ── Sort ── */}
              <FilterDropdown
                label={filters.sort ? SORT_OPTIONS.find(s => s.value === filters.sort)?.label || 'Sort' : 'Sort'}
                active={filters.sort !== ''}
                onClear={() => updateFilter('sort', '')}
              >
                <div className="flex flex-col gap-1">
                  {SORT_OPTIONS.map(({ value, label }) => (
                    <button
                      key={value}
                      onClick={() => updateFilter('sort', filters.sort === value ? '' : value)}
                      className={`text-left px-3 py-2 rounded-md text-[12px] font-semibold tracking-[0.5px] transition-all bg-transparent border-none cursor-pointer
                        ${filters.sort === value
                          ? 'bg-[rgba(255,69,0,0.15)] text-[#ff4500]'
                          : 'text-white/50 hover:text-white hover:bg-white/[0.05]'
                        }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </FilterDropdown>

              {/* ── In Stock Toggle ── */}
              <button
                onClick={() => updateFilter('inStockOnly', !filters.inStockOnly)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-md text-[12px] font-bold tracking-[1px] uppercase border transition-all cursor-pointer bg-transparent flex-shrink-0
                  ${filters.inStockOnly
                    ? 'border-[#ff4500] text-[#ff4500] bg-[rgba(255,69,0,0.08)]'
                    : 'border-white/[0.1] text-white/50 hover:border-white/25 hover:text-white/80'
                  }`}
              >
                <span className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center flex-shrink-0 transition-all ${filters.inStockOnly ? 'bg-[#ff4500] border-[#ff4500]' : 'border-white/30'}`}>
                  {filters.inStockOnly && (
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                      <path d="M1 4l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                In Stock
              </button>

              {/* Divider + Results + Clear */}
              <div className="flex items-center gap-3 ml-auto flex-shrink-0">
                <span className="text-white/20 text-[13px]">
                  <span className="text-white/50 font-semibold">{products.length}</span> results
                </span>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="flex items-center gap-1.5 text-[11px] font-bold tracking-[1px] uppercase text-white/30 hover:text-[#ff4500] transition-colors bg-transparent border-none cursor-pointer active-chip"
                  >
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    </svg>
                    Clear all ({activeFilterCount})
                  </button>
                )}
              </div>
            </div>

            {/* Mobile filter trigger */}
            <div className="flex md:hidden items-center justify-between">
              <button
                onClick={() => setMobileFiltersOpen(true)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-md text-[12px] font-bold tracking-[1px] uppercase border transition-all cursor-pointer bg-transparent
                  ${activeFilterCount > 0 ? 'border-[#ff4500] text-[#ff4500]' : 'border-white/[0.1] text-white/50'}`}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <line x1="4" y1="6" x2="20" y2="6" /><line x1="8" y1="12" x2="20" y2="12" /><line x1="12" y1="18" x2="20" y2="18" />
                </svg>
                Filters
                {activeFilterCount > 0 && (
                  <span className="bg-[#ff4500] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <span className="text-white/30 text-[13px]">
                <span className="text-white/50 font-semibold">{products.length}</span> results
              </span>
            </div>
          </div>

          {/* ── ACTIVE FILTER CHIPS ── */}
          {activeFilterCount > 0 && (
            <div className="max-w-7xl mx-auto px-5 sm:px-8 pb-3 flex flex-wrap gap-2">
              {filters.category && (
                <span className="active-chip inline-flex items-center gap-1.5 bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.3)] text-[#ff6a2f] text-[10px] font-bold tracking-[1px] uppercase px-3 py-1.5 rounded-full">
                  {filters.category}
                  <button onClick={() => updateFilter('category', '')} className="bg-transparent border-none cursor-pointer text-current leading-none p-0 flex items-center hover:text-white transition-colors">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1 1l6 6M7 1L1 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  </button>
                </span>
              )}
              {(filters.priceMin > 0 || filters.priceMax < 100000) && (
                <span className="active-chip inline-flex items-center gap-1.5 bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.3)] text-[#ff6a2f] text-[10px] font-bold tracking-[1px] uppercase px-3 py-1.5 rounded-full">
                  Rs {filters.priceMin.toLocaleString()} – {filters.priceMax.toLocaleString()}
                  <button onClick={() => setFilters((f) => ({ ...f, priceMin: 0, priceMax: 100000 }))} className="bg-transparent border-none cursor-pointer text-current leading-none p-0 flex items-center hover:text-white transition-colors">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1 1l6 6M7 1L1 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  </button>
                </span>
              )}
              {filters.sizes.map((s) => (
                <span key={s} className="active-chip inline-flex items-center gap-1.5 bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.3)] text-[#ff6a2f] text-[10px] font-bold tracking-[1px] uppercase px-3 py-1.5 rounded-full">
                  {s}
                  <button onClick={() => toggleArrayFilter('sizes', s)} className="bg-transparent border-none cursor-pointer text-current leading-none p-0 flex items-center hover:text-white transition-colors">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1 1l6 6M7 1L1 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  </button>
                </span>
              ))}
              {filters.colors.map((c) => (
                <span key={c} className="active-chip inline-flex items-center gap-1.5 bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.3)] text-[#ff6a2f] text-[10px] font-bold tracking-[1px] uppercase px-3 py-1.5 rounded-full">
                  <span className="w-2.5 h-2.5 rounded-full border border-white/20" style={{ background: COLORS.find(col => col.name.toLowerCase() === c)?.hex }} />
                  {c}
                  <button onClick={() => toggleArrayFilter('colors', c)} className="bg-transparent border-none cursor-pointer text-current leading-none p-0 flex items-center hover:text-white transition-colors">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1 1l6 6M7 1L1 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  </button>
                </span>
              ))}
              {filters.sort && (
                <span className="active-chip inline-flex items-center gap-1.5 bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.3)] text-[#ff6a2f] text-[10px] font-bold tracking-[1px] uppercase px-3 py-1.5 rounded-full">
                  {SORT_OPTIONS.find(s => s.value === filters.sort)?.label}
                  <button onClick={() => updateFilter('sort', '')} className="bg-transparent border-none cursor-pointer text-current leading-none p-0 flex items-center hover:text-white transition-colors">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1 1l6 6M7 1L1 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  </button>
                </span>
              )}
              {filters.inStockOnly && (
                <span className="active-chip inline-flex items-center gap-1.5 bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.3)] text-[#ff6a2f] text-[10px] font-bold tracking-[1px] uppercase px-3 py-1.5 rounded-full">
                  In Stock Only
                  <button onClick={() => updateFilter('inStockOnly', false)} className="bg-transparent border-none cursor-pointer text-current leading-none p-0 flex items-center hover:text-white transition-colors">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1 1l6 6M7 1L1 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  </button>
                </span>
              )}
            </div>
          )}
        </div>

        {/* ── MOBILE FILTER DRAWER ── */}
        {mobileFiltersOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileFiltersOpen(false)} />
            <div className="mobile-drawer absolute left-0 top-0 h-full w-[85vw] max-w-[340px] bg-[#0f0f0f] border-r border-[rgba(255,69,0,0.15)] flex flex-col">
              <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
                <span className="text-white text-[14px] font-bold tracking-[2px] uppercase">Filters</span>
                {activeFilterCount > 0 && (
                  <button onClick={clearAllFilters} className="text-[#ff4500] text-[11px] font-bold tracking-[1px] uppercase bg-transparent border-none cursor-pointer">
                    Clear All
                  </button>
                )}
                <button onClick={() => setMobileFiltersOpen(false)} className="text-white/40 hover:text-white bg-transparent border-none cursor-pointer p-1">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M1 1l14 14M15 1L1 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">

                {/* Category */}
                <div>
                  <p className="text-white/30 text-[10px] font-bold tracking-[2px] uppercase mb-3">Category</p>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => (
                      <button key={cat} onClick={() => updateFilter('category', filters.category === cat.toLowerCase() ? '' : cat.toLowerCase())}
                        className={`px-4 py-2 rounded-sm text-[11px] font-bold tracking-[1px] uppercase border transition-all bg-transparent cursor-pointer
                          ${filters.category === cat.toLowerCase() ? 'border-[#ff4500] text-[#ff4500] bg-[rgba(255,69,0,0.1)]' : 'border-white/10 text-white/40 hover:border-white/25'}`}>
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price */}
                <div>
                  <p className="text-white/30 text-[10px] font-bold tracking-[2px] uppercase mb-3">Price Range</p>
                  <PriceRangeSlider min={0} max={100000} value={[filters.priceMin, filters.priceMax]}
                    onChange={([min, max]) => setFilters((f) => ({ ...f, priceMin: min, priceMax: max }))} />
                </div>

                {/* Size */}
                <div>
                  <p className="text-white/30 text-[10px] font-bold tracking-[2px] uppercase mb-3">Size</p>
                  <div className="grid grid-cols-4 gap-2">
                    {SIZES.map((size) => (
                      <button key={size} onClick={() => toggleArrayFilter('sizes', size)}
                        className={`py-2.5 text-[11px] font-bold tracking-[1px] uppercase rounded-sm border transition-all bg-transparent cursor-pointer
                          ${filters.sizes.includes(size) ? 'border-[#ff4500] text-[#ff4500] bg-[rgba(255,69,0,0.1)]' : 'border-white/10 text-white/40'}`}>
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color */}
                <div>
                  <p className="text-white/30 text-[10px] font-bold tracking-[2px] uppercase mb-3">Color</p>
                  <div className="grid grid-cols-4 gap-2">
                    {COLORS.map(({ name, hex }) => (
                      <button key={name} onClick={() => toggleArrayFilter('colors', name.toLowerCase())}
                        className={`flex flex-col items-center gap-1.5 p-2 rounded-md border transition-all bg-transparent cursor-pointer
                          ${filters.colors.includes(name.toLowerCase()) ? 'border-[#ff4500]' : 'border-transparent hover:border-white/15'}`}>
                        <span className="w-7 h-7 rounded-full border border-white/10" style={{ background: hex }} />
                        <span className="text-[9px] font-semibold text-white/40 uppercase">{name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort */}
                <div>
                  <p className="text-white/30 text-[10px] font-bold tracking-[2px] uppercase mb-3">Sort By</p>
                  <div className="flex flex-col gap-1">
                    {SORT_OPTIONS.map(({ value, label }) => (
                      <button key={value} onClick={() => updateFilter('sort', filters.sort === value ? '' : value)}
                        className={`text-left px-3 py-2.5 rounded-md text-[12px] font-semibold tracking-[0.5px] transition-all bg-transparent border-none cursor-pointer
                          ${filters.sort === value ? 'bg-[rgba(255,69,0,0.15)] text-[#ff4500]' : 'text-white/50 hover:text-white hover:bg-white/[0.05]'}`}>
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* In Stock */}
                <button onClick={() => updateFilter('inStockOnly', !filters.inStockOnly)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-md border transition-all bg-transparent cursor-pointer
                    ${filters.inStockOnly ? 'border-[#ff4500] text-[#ff4500] bg-[rgba(255,69,0,0.08)]' : 'border-white/10 text-white/50'}`}>
                  <span className="text-[12px] font-bold tracking-[1px] uppercase">In Stock Only</span>
                  <span className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-all ${filters.inStockOnly ? 'bg-[#ff4500] border-[#ff4500]' : 'border-white/30'}`}>
                    {filters.inStockOnly && <svg width="8" height="8" viewBox="0 0 8 8" fill="none"><path d="M1 4l2 2 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                  </span>
                </button>
              </div>

              <div className="px-5 py-4 border-t border-white/[0.06]">
                <button onClick={() => setMobileFiltersOpen(false)}
                  className="w-full bg-[#ff4500] hover:bg-[#e03d00] text-white text-[12px] font-bold tracking-[1.5px] uppercase py-3.5 rounded-sm border-none cursor-pointer transition-colors">
                  Show {products.length} Results
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── PRODUCT GRID ── */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-28 gap-5">
            <div className="w-12 h-12 border-2 border-[rgba(255,69,0,0.2)] border-t-[#ff4500] rounded-full" style={{ animation: 'spin-slow 0.8s linear infinite' }} />
            <span className="text-white/30 text-[13px] tracking-[1px] uppercase">Loading products...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-28 gap-4">
            <div className="w-16 h-16 border border-[rgba(255,69,0,0.2)] rounded-lg flex items-center justify-center">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,69,0,0.5)" strokeWidth="1.5">
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
            </div>
            <p className="text-white/40 text-[14px]">No products found</p>
            <button onClick={clearAllFilters} className="text-[#ff4500] text-[12px] font-bold tracking-[1px] uppercase underline bg-transparent border-none cursor-pointer hover:no-underline">
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 max-w-7xl mx-auto px-5 sm:px-8 py-10">
            {products.map((product) => {
              const discountedVariants = getDiscountedVariants(product, promotions);
              const cheapestVariant = discountedVariants.reduce(
                (lowest, current) => (current.discountedPrice ?? current.price) < (lowest.discountedPrice ?? lowest.price) ? current : lowest,
                discountedVariants[0]
              );
              const isOutOfStock = product.variants.every((v) => (v.sizes || []).reduce((s, sz) => s + sz.stock, 0) === 0);
              const hasDiscount = cheapestVariant.discountedPrice !== undefined && cheapestVariant.discountedPrice < cheapestVariant.price;

              return (
                <div key={product._id} className="product-card group bg-[#111] border border-white/[0.06] hover:border-[rgba(255,69,0,0.35)] rounded-lg overflow-hidden flex flex-col transition-all duration-300">
                  <div className="relative h-72 w-full overflow-hidden bg-[#0f0f0f]">
                    <Image src={cheapestVariant?.images?.[0] || '/placeholder.png'} alt={product.name} fill className="object-cover card-img" priority />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      {hasDiscount && <span className="bg-[#ff4500] text-white text-[10px] font-bold tracking-[1px] uppercase px-2.5 py-1 rounded-sm">Sale</span>}
                      {product.isFeatured && <span className="bg-white/10 backdrop-blur-sm text-white text-[10px] font-bold tracking-[1px] uppercase px-2.5 py-1 rounded-sm border border-white/20">Featured</span>}
                      {isOutOfStock && <span className="bg-black/70 text-white/60 text-[10px] font-bold tracking-[1px] uppercase px-2.5 py-1 rounded-sm">Sold Out</span>}
                    </div>
                  </div>
                  <div className="p-5 flex flex-col flex-grow">
                    <h2 className="text-white text-[15px] font-semibold line-clamp-1 mb-2">{product.name}</h2>
                    <p className="text-white/35 text-[13px] line-clamp-2 leading-relaxed mb-4 flex-grow">{product.description}</p>
                    <div className="flex items-baseline gap-2 mb-3">
                      {hasDiscount ? (
                        <>
                          <span className="text-[#ff4500] text-[22px]" style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '1px' }}>Rs {cheapestVariant.discountedPrice!.toFixed(2)}</span>
                          <span className="text-white/30 text-[13px] line-through">Rs {cheapestVariant.price.toFixed(2)}</span>
                        </>
                      ) : (
                        <span className="text-white text-[22px]" style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '1px' }}>Rs {cheapestVariant.price.toFixed(2)}</span>
                      )}
                    </div>
                    {cheapestVariant.appliesPromotion?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {cheapestVariant.appliesPromotion.map((promo, idx) => (
                          <span key={idx} className="inline-flex items-center gap-1 bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.25)] text-[#ff6a2f] text-[10px] font-bold tracking-[1px] uppercase px-2.5 py-1 rounded-sm">
                            ✦ {promo}
                          </span>
                        ))}
                      </div>
                    )}
                    <Link href={`/productDetail/${product.slug}`} onClick={() => handleClick(product._id)}>
                      <button
                        disabled={loadingProducts[product._id] || isOutOfStock}
                        className={`w-full py-3 text-[12px] font-bold tracking-[1.5px] uppercase rounded-sm transition-all border-none cursor-pointer
                          ${isOutOfStock ? 'bg-white/[0.05] text-white/20 cursor-not-allowed' : loadingProducts[product._id] ? 'bg-[rgba(255,69,0,0.4)] text-white/50 cursor-not-allowed' : 'bg-[#ff4500] hover:bg-[#e03d00] text-white hover:-translate-y-0.5 active:scale-95'}`}
                      >
                        {isOutOfStock ? 'Out of Stock' : loadingProducts[product._id] ? 'Loading...' : 'View Details'}
                      </button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── PAGINATION ── */}
        {totalPages > 1 && (
          <div className="flex flex-wrap justify-center items-center gap-2 pb-20 px-4">
            <button disabled={currentPage <= 1} onClick={() => setCurrentPage(1)} className="page-btn w-10 h-10 flex items-center justify-center bg-[#111] border border-white/[0.08] text-white/40 rounded-md text-sm">⏮</button>
            <button disabled={currentPage <= 1} onClick={() => setCurrentPage((p) => p - 1)} className="page-btn w-10 h-10 flex items-center justify-center bg-[#111] border border-white/[0.08] text-white/40 rounded-md text-sm">←</button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).slice(Math.max(currentPage - 3, 0), Math.min(currentPage + 2, totalPages)).map((page) => (
              <button key={page} onClick={() => setCurrentPage(page)}
                className={`page-btn w-10 h-10 flex items-center justify-center rounded-md text-[13px] font-bold transition-all border ${page === currentPage ? 'bg-[#ff4500] border-[#ff4500] text-white' : 'bg-[#111] border-white/[0.08] text-white/40'}`}>
                {page}
              </button>
            ))}
            <button disabled={currentPage >= totalPages} onClick={() => setCurrentPage((p) => p + 1)} className="page-btn w-10 h-10 flex items-center justify-center bg-[#111] border border-white/[0.08] text-white/40 rounded-md text-sm">→</button>
            <button disabled={currentPage >= totalPages} onClick={() => setCurrentPage(totalPages)} className="page-btn w-10 h-10 flex items-center justify-center bg-[#111] border border-white/[0.08] text-white/40 rounded-md text-sm">⏭</button>
          </div>
        )}
      </div>
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#080808]" />}>
      <HomePageContent />
    </Suspense>
  );
}