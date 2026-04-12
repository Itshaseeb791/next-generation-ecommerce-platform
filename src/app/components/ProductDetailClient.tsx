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
  relatedProducts?: ProductData[];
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
  const { addToCart } = useCart();
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const router = useRouter();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isDisabled, setIsDisabled] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'details' | 'shipping'>('description');
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number } | null>(null);
  const [wishlist, setWishlist] = useState(false);

  const selectedVariant = discountedVariants[selectedVariantIndex];
  const currentStock = selectedVariant.sizes.find((s) => s.size === selectedSize)?.stock || 0;
  const disableActions = !selectedSize || quantity > currentStock;
  const totalStock = selectedVariant.sizes.reduce((sum, s) => sum + s.stock, 0);
  const isOutOfStock = totalStock === 0;
  const hasDiscount = selectedVariant.discountedPrice < selectedVariant.price;
  const discountPct = Math.round((1 - selectedVariant.discountedPrice / selectedVariant.price) * 100);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setZoomPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const handleAddToCart = async () => {
    setIsDisabled(true);
    const userId = await getUserId();
    if (!userId) { alert('You must be logged in to add items to the cart'); router.push('/login'); return; }
    if (!selectedColor || !selectedSize) { alert('Please select color and size'); setIsDisabled(false); return; }
    const variant = discountedVariants[selectedVariantIndex];
    if (!variant) { alert('Variant not found'); setIsDisabled(false); return; }
    const sizeObj = variant.sizes.find((s) => s.size === selectedSize);
    if (!sizeObj) { alert('Selected size not available in this variant'); setIsDisabled(false); return; }
    if (quantity <= 0) { alert('Please select at least 1 item.'); setIsDisabled(false); return; }
    if (quantity > sizeObj.stock) { alert(`Only ${sizeObj.stock} items available`); setIsDisabled(false); return; }

    addToCart({
      userId,
      productId: product._id,
      variantId: variant._id,
      size: selectedSize,
      quantity,
      name: product.name,
      originalPrice: variant.price,
      discountedPrice: variant.discountedPrice,
      appliedPromotions: variant.appliesPromotion,
      image: variant.images?.[selectedImageIndex] || variant.images?.[0],
    });

    setAddedToCart(true);
    toast.success('🛒 Item added to cart');
    setTimeout(() => { setAddedToCart(false); setIsDisabled(false); }, 2000);
  };

  const handleBuyNow = async () => {
    setIsDisabled(true);
    const userId = await getUserId();
    if (!userId) { alert('You must be logged in'); router.push('/login'); return; }
    if (!selectedColor || !selectedSize) { alert('Please select color and size'); setIsDisabled(false); return; }
    const variant = discountedVariants[selectedVariantIndex];
    if (!variant) { alert('Variant not found'); setIsDisabled(false); return; }
    const sizeObj = variant.sizes.find((s) => s.size === selectedSize);
    if (!sizeObj) { alert('Selected size not available'); setIsDisabled(false); return; }
    if (quantity > sizeObj.stock) { alert(`Only ${sizeObj.stock} items available`); setIsDisabled(false); return; }
    if (quantity <= 0) { alert('Please select at least 1 item.'); setIsDisabled(false); return; }

    localStorage.setItem('checkoutItem', JSON.stringify([{
      productId: product._id,
      variantId: variant._id,
      size: selectedSize,
      quantity,
      name: product.name,
      originalPrice: variant.price,
      discountedPrice: variant.discountedPrice,
      appliedPromotions: variant.appliesPromotion,
      image: variant.images?.[selectedImageIndex] || variant.images?.[0],
    }]));
    sessionStorage.setItem('prevPage', JSON.stringify({ url: window.location.href, timestamp: Date.now() }));
    router.push('/checkOut');
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap');
        @keyframes fade-up { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pop-in { 0%{transform:scale(0.85);opacity:0} 100%{transform:scale(1);opacity:1} }
        @keyframes shimmer { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
        @keyframes pulse-ring { 0%{box-shadow:0 0 0 0 rgba(255,69,0,0.4)} 70%{box-shadow:0 0 0 8px rgba(255,69,0,0)} 100%{box-shadow:0 0 0 0 rgba(255,69,0,0)} }
        .fade-up { animation: fade-up 0.5s ease forwards; }
        .fade-up-2 { animation: fade-up 0.5s ease forwards 0.1s; opacity:0; }
        .pop-in { animation: pop-in 0.3s cubic-bezier(0.16,1,0.3,1) forwards; }
        .thumb-active { animation: pulse-ring 0.5s ease; }
        .img-main { transition: transform 0.5s cubic-bezier(0.16,1,0.3,1); }
        .size-btn { transition: all 0.15s ease; }
        .size-btn:hover:not(:disabled) { transform: translateY(-1px); }
        .card-hover { transition: transform 0.3s ease, border-color 0.2s; }
        .card-hover:hover { transform: translateY(-5px); border-color: rgba(255,69,0,0.4) !important; }
        .qty-btn:active { transform: scale(0.88); }
        .wishlist-btn { transition: color 0.2s, transform 0.2s; }
        .wishlist-btn:hover { transform: scale(1.15); }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; }
      `}</style>

      <div className="min-h-screen bg-[#080808]" style={{ fontFamily: "'Barlow', sans-serif" }}>

        {/* ── BREADCRUMB ── */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-2">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[1px] uppercase text-white/20">
            <Link href="/" className="hover:text-[#ff4500] transition-colors no-underline text-white/20">Home</Link>
            <span>/</span>
            <Link href={`/?category=${product.category}`} className="hover:text-[#ff4500] transition-colors no-underline text-white/20 capitalize">{product.category}</Link>
            <span>/</span>
            <span className="text-white/45 line-clamp-1">{product.name}</span>
          </div>
        </div>

        {/* ── MAIN GRID ── */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 md:grid-cols-2 gap-10 xl:gap-16">

          {/* ══ LEFT: IMAGE GALLERY ══ */}
          <div className="flex flex-col-reverse md:flex-row gap-4 fade-up">

            {/* Thumbnails */}
            <div
              className="flex md:flex-col gap-2 overflow-x-auto md:overflow-y-auto md:max-h-[580px] pb-1 md:pb-0 flex-shrink-0"
              style={{ scrollbarWidth: 'none' }}
            >
              {selectedVariant.images
                .filter((img) => img && img.trim() !== '')
                .map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative flex-shrink-0 w-[68px] h-[68px] rounded-md overflow-hidden border-2 bg-transparent p-0 cursor-pointer transition-all
                      ${selectedImageIndex === idx
                        ? 'border-[#ff4500] opacity-100 thumb-active'
                        : 'border-white/[0.08] opacity-45 hover:opacity-80 hover:border-white/20'
                      }`}
                  >
                    <Image src={img} alt={`View ${idx + 1}`} fill className="object-cover" />
                  </button>
                ))}
            </div>

            {/* Main image */}
            <div
              className="relative flex-1 aspect-square rounded-lg overflow-hidden bg-[#111] border border-white/[0.06] cursor-crosshair"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setZoomPos(null)}
            >
              {selectedVariant.images[selectedImageIndex] ? (
                <Image
                  src={selectedVariant.images[selectedImageIndex]}
                  alt={product.name}
                  fill
                  priority
                  className="object-cover img-main"
                  style={zoomPos
                    ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`, transform: 'scale(1.6)' }
                    : { transform: 'scale(1)' }}
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-white/20 text-[13px]">No image</div>
              )}

              {/* Top-left badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
                {isOutOfStock && (
                  <span className="bg-black/80 text-white/50 text-[10px] font-bold tracking-[1px] uppercase px-2.5 py-1 rounded-sm">Sold Out</span>
                )}
                {!isOutOfStock && totalStock <= 5 && (
                  <span className="bg-[#ff4500] text-white text-[10px] font-bold tracking-[1px] uppercase px-2.5 py-1 rounded-sm pop-in">
                    Only {totalStock} left!
                  </span>
                )}
                {hasDiscount && (
                  <span className="bg-[rgba(255,69,0,0.9)] text-white text-[10px] font-bold tracking-[1px] uppercase px-2.5 py-1 rounded-sm">
                    -{discountPct}%
                  </span>
                )}
              </div>

              {/* Wishlist */}
              <button
                onClick={() => setWishlist((v) => !v)}
                className="wishlist-btn absolute top-3 right-3 w-9 h-9 bg-black/50 backdrop-blur-sm border border-white/10 rounded-md flex items-center justify-center cursor-pointer"
                style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill={wishlist ? '#ff4500' : 'none'} stroke={wishlist ? '#ff4500' : 'rgba(255,255,255,0.5)'} strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
                </svg>
              </button>

              {/* Zoom hint */}
              {!zoomPos && (
                <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white/30 text-[10px] font-semibold tracking-[1px] uppercase px-2 py-1 rounded-sm pointer-events-none">
                  Hover to zoom
                </div>
              )}
            </div>
          </div>

          {/* ══ RIGHT: PRODUCT INFO ══ */}
          <div className="space-y-5 md:sticky md:top-24 self-start fade-up-2">

            {/* Category + badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[#ff4500] text-[10px] font-bold tracking-[2px] uppercase">{product.category}</span>
              {product.isFeatured && (
                <span className="bg-white/[0.06] border border-white/10 text-white/40 text-[10px] font-bold tracking-[1px] uppercase px-2 py-0.5 rounded-sm">
                  Featured
                </span>
              )}
              {selectedVariant.appliesPromotion.length > 0 && selectedVariant.appliesPromotion.map((promo, i) => (
                <span key={i} className="bg-[rgba(255,69,0,0.12)] border border-[rgba(255,69,0,0.3)] text-[#ff6a2f] text-[10px] font-bold tracking-[1px] uppercase px-2 py-0.5 rounded-sm">
                  ✦ {promo}
                </span>
              ))}
            </div>

            {/* Title */}
            <h1
              className="text-white leading-[0.95]"
              style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(36px, 5vw, 60px)', letterSpacing: '1px' }}
            >
              {product.name}
            </h1>

            {/* Stars */}
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} width="13" height="13" viewBox="0 0 24 24" fill={i < 4 ? '#ff4500' : 'none'} stroke="#ff4500" strokeWidth="1.5">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>
              <span className="text-white/25 text-[12px]">4.0 · 128 reviews</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 py-4 border-y border-white/[0.06]">
              <span
                className={hasDiscount ? 'text-[#ff4500]' : 'text-white'}
                style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '44px', letterSpacing: '1px', lineHeight: 1 }}
              >
                Rs {selectedVariant.discountedPrice.toLocaleString()}
              </span>
              {hasDiscount && (
                <>
                  <span className="text-white/25 text-[20px] line-through">
                    Rs {selectedVariant.price.toLocaleString()}
                  </span>
                  <span className="bg-[rgba(255,69,0,0.12)] border border-[rgba(255,69,0,0.3)] text-[#ff6a2f] text-[11px] font-bold tracking-[1px] uppercase px-2.5 py-1 rounded-sm pop-in">
                    Save {discountPct}%
                  </span>
                </>
              )}
            </div>

            <p className="text-white/25 text-[12px] -mt-2">Tax included. Shipping calculated at checkout.</p>

            {/* Color selector */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-white/40 text-[11px] font-bold tracking-[2px] uppercase">Color</p>
                <p className="text-white text-[13px] font-semibold">{selectedVariant.color}</p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {discountedVariants.map((variant, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedVariantIndex(idx);
                      setSelectedColor(variant.color);
                      setSelectedImageIndex(0);
                      setSelectedSize(null);
                    }}
                    className={`relative flex flex-col items-center gap-1.5 bg-transparent border-2 rounded-md p-1.5 cursor-pointer transition-all
                      ${selectedVariantIndex === idx
                        ? 'border-[#ff4500]'
                        : 'border-white/[0.08] hover:border-white/20'
                      }`}
                  >
                    {variant.images?.[0] ? (
                      <div className="relative w-12 h-12 rounded-sm overflow-hidden">
                        <Image src={variant.images[0]} alt={variant.color} fill className="object-cover" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-sm bg-white/[0.05] flex items-center justify-center">
                        <span className="text-white/20 text-[9px]">N/A</span>
                      </div>
                    )}
                    <span className="text-[9px] font-bold tracking-[0.5px] uppercase text-white/40 max-w-[52px] text-center truncate">
                      {variant.color}
                    </span>
                    {selectedVariantIndex === idx && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#ff4500] rounded-full flex items-center justify-center">
                        <svg width="7" height="7" viewBox="0 0 7 7" fill="none">
                          <path d="M1 3.5l1.5 1.5L6 1.5" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Size selector */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-white/40 text-[11px] font-bold tracking-[2px] uppercase">Size</p>
                <div className="flex items-center gap-3">
                  {selectedSize && (
                    <span className={`text-[11px] font-semibold ${currentStock <= 3 ? 'text-[#ff4500]' : 'text-white/30'}`}>
                      {currentStock <= 3 && currentStock > 0 ? `Only ${currentStock} left` : `${currentStock} in stock`}
                    </span>
                  )}
                  <button className="text-[11px] text-white/20 hover:text-[#ff4500] transition-colors bg-transparent border-none cursor-pointer p-0 underline">
                    Size guide
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedVariant.sizes.map((opt) => (
                  <button
                    key={opt.size}
                    size-btn=""
                    onClick={() => opt.stock > 0 && setSelectedSize(opt.size)}
                    disabled={opt.stock === 0}
                    className={`size-btn relative w-14 h-12 rounded-sm text-[12px] font-bold tracking-[1px] uppercase border bg-transparent transition-all cursor-pointer
                      ${opt.stock === 0
                        ? 'border-white/[0.04] text-white/12 cursor-not-allowed'
                        : selectedSize === opt.size
                          ? 'border-[#ff4500] text-[#ff4500] bg-[rgba(255,69,0,0.08)]'
                          : 'border-white/[0.1] text-white/40 hover:border-white/25 hover:text-white/70'
                      }`}
                  >
                    {opt.size}
                    {opt.stock === 0 && (
                      <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="absolute w-full h-px bg-white/10 rotate-45" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {!selectedSize && (
                <p className="text-white/20 text-[11px] mt-2 tracking-[0.5px]">← Select a size to continue</p>
              )}
            </div>

            {/* Quantity */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-white/40 text-[11px] font-bold tracking-[2px] uppercase">Quantity</p>
                {selectedSize && currentStock > 0 && (
                  <span className="text-white/25 text-[12px]">{currentStock} available</span>
                )}
              </div>
              <div className="flex items-center gap-0 border border-white/[0.1] rounded-sm w-fit">
                <button
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  className="qty-btn w-11 h-11 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.04] transition-all bg-transparent border-none cursor-pointer text-xl font-light select-none"
                >
                  −
                </button>
                <span
                  className="w-14 text-center text-white border-x border-white/[0.1] h-11 flex items-center justify-center select-none"
                  style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '20px', letterSpacing: '2px' }}
                >
                  {quantity}
                </span>
                <button
                  onClick={() => {
                    if (selectedSize && quantity >= currentStock) {
                      toast.warning(`Only ${currentStock} items available`);
                      return;
                    }
                    setQuantity((prev) => prev + 1);
                  }}
                  className="qty-btn w-11 h-11 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.04] transition-all bg-transparent border-none cursor-pointer text-xl font-light select-none"
                >
                  +
                </button>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                onClick={handleAddToCart}
                disabled={disableActions || isDisabled}
                className={`flex-1 flex items-center justify-center gap-2 py-4 text-[13px] font-bold tracking-[1.5px] uppercase rounded-sm border-none transition-all cursor-pointer
                  ${isOutOfStock
                    ? 'bg-white/[0.04] text-white/15 cursor-not-allowed'
                    : disableActions
                      ? 'bg-white/[0.04] text-white/25 cursor-not-allowed'
                      : addedToCart
                        ? 'bg-[#1a5c35] text-white'
                        : 'bg-[#ff4500] hover:bg-[#e03d00] text-white hover:-translate-y-0.5 active:scale-[0.98]'
                  }`}
              >
                {addedToCart ? (
                  <>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M2 7l3 3 7-7" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Added to Cart!
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                      <line x1="3" y1="6" x2="21" y2="6" />
                      <path d="M16 10a4 4 0 01-8 0" />
                    </svg>
                    {isOutOfStock ? 'Out of Stock' : !selectedSize ? 'Select a Size' : !selectedColor ? 'Select a Color' : 'Add to Cart'}
                  </>
                )}
              </button>

              <button
                onClick={handleBuyNow}
                disabled={disableActions || isDisabled}
                className={`flex-1 py-4 text-[13px] font-bold tracking-[1.5px] uppercase rounded-sm transition-all
                  ${disableActions || isDisabled
                    ? 'bg-transparent border border-white/[0.06] text-white/15 cursor-not-allowed'
                    : 'bg-transparent border border-[#ff4500] text-[#ff4500] hover:bg-[#ff4500] hover:text-white hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer'
                  }`}
              >
                Buy It Now
              </button>
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/[0.05]">
              {[
                { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="1.5" strokeLinecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>, label: 'Free Delivery' },
                { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="1.5" strokeLinecap="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>, label: '30-Day Returns' },
                { icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="1.5" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>, label: 'Secure Pay' },
              ].map(({ icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-2 py-3.5 rounded-md bg-white/[0.02] border border-white/[0.05]">
                  {icon}
                  <span className="text-white/30 text-[9px] font-bold tracking-[1px] uppercase text-center">{label}</span>
                </div>
              ))}
            </div>

            {/* Tabs */}
            <div className="border border-white/[0.06] rounded-lg overflow-hidden">
              <div className="flex border-b border-white/[0.06]">
                {(['description', 'details', 'shipping'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-3 text-[10px] font-bold tracking-[1.5px] uppercase transition-all bg-transparent border-none cursor-pointer
                      ${activeTab === tab
                        ? 'text-[#ff4500] bg-[rgba(255,69,0,0.06)] border-b border-[#ff4500]'
                        : 'text-white/25 hover:text-white/50 hover:bg-white/[0.02]'
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="p-4 text-white/40 text-[13px] leading-relaxed min-h-[90px]">
                {activeTab === 'description' && <p>{product.description}</p>}
                {activeTab === 'details' && (
                  <ul className="space-y-2">
                    {[
                      ['Category', product.category],
                      ['Color', selectedVariant.color],
                      ['Material', 'Premium Performance Fabric'],
                      ['Fit', 'Athletic Cut'],
                      ['Care', 'Machine wash cold'],
                    ].map(([k, v]) => (
                      <li key={k} className="flex justify-between border-b border-white/[0.04] pb-1.5 last:border-0 last:pb-0">
                        <span className="text-white/25 capitalize">{k}</span>
                        <span className="text-white/50 capitalize">{v}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {activeTab === 'shipping' && (
                  <ul className="space-y-2">
                    {[
                      ['Standard', '3–5 business days'],
                      ['Express', '1–2 business days'],
                      ['Free threshold', 'Orders over Rs 5,000'],
                      ['Returns', '30 days, hassle-free'],
                      ['COD', 'Available on all orders'],
                    ].map(([k, v]) => (
                      <li key={k} className="flex justify-between border-b border-white/[0.04] pb-1.5 last:border-0 last:pb-0">
                        <span className="text-white/25">{k}</span>
                        <span className="text-white/50">{v}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── RELATED PRODUCTS ── */}
        {Array.isArray(relatedProducts) && relatedProducts.length > 0 && (
          <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20 mt-10">
            <div className="flex items-center gap-5 mb-8">
              <div>
                <p className="text-[#ff4500] text-[11px] font-bold tracking-[2px] uppercase mb-1">Explore More</p>
                <h2
                  className="text-white"
                  style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(28px,5vw,44px)', letterSpacing: '1px' }}
                >
                  You May Also Like
                </h2>
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-[rgba(255,69,0,0.4)] to-transparent" />
            </div>

            <div
              className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 md:grid md:grid-cols-3 lg:grid-cols-5 md:gap-5"
              style={{ scrollbarWidth: 'none' }}
            >
              {relatedProducts.map((item: any) => {
                const v = item.variants?.[0];
                if (!v) return null;
                const rHasDiscount = v.discountedPrice && v.discountedPrice < v.price;
                return (
                  <Link
                    key={item._id}
                    href={`/productDetail/${item.slug || item._id}`}
                    className="card-hover group flex-shrink-0 w-64 md:w-auto snap-start bg-[#111] border border-white/[0.06] rounded-lg overflow-hidden no-underline block"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#0f0f0f]">
                      <Image
                        src={v.images?.[0] || '/placeholder.png'}
                        alt={item.name}
                        fill
                        className="object-cover transition-transform duration-600 group-hover:scale-106"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      {rHasDiscount && (
                        <span className="absolute top-2.5 left-2.5 bg-[#ff4500] text-white text-[9px] font-bold tracking-[1px] uppercase px-2 py-0.5 rounded-sm">
                          Sale
                        </span>
                      )}
                    </div>
                    <div className="p-3.5">
                      <p className="text-white/30 text-[9px] font-bold tracking-[1.5px] uppercase mb-1">{item.category}</p>
                      <p className="text-white text-[13px] font-semibold line-clamp-1 mb-1.5">{item.name}</p>
                      <div className="flex items-baseline gap-2">
                        <span
                          className="text-[#ff4500] text-[18px]"
                          style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '1px' }}
                        >
                          Rs {(v.discountedPrice || v.price).toLocaleString()}
                        </span>
                        {rHasDiscount && (
                          <span className="text-white/25 text-[12px] line-through">
                            Rs {v.price.toLocaleString()}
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
    </>
  );
}