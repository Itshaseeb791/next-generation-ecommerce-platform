'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import NavBar from '@/app/components/NavBar';
import type { ProductData } from '@/app/model/productType';

interface ProductDetailClientProps {
  product: ProductData;
  promotions?: any;
  discountedVariants?: any;
  relatedProducts?: ProductData[];
}

export default function ProductDetailClient({
  product,
  promotions,
  discountedVariants,
  relatedProducts = [],
}: ProductDetailClientProps) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [selectedImage, setSelectedImage] = useState(selectedVariant.images[0]);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeTab, setActiveTab] = useState<'description' | 'details' | 'shipping'>('description');
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number } | null>(null);

  const handleVariantChange = (variant: ProductData['variants'][0]) => {
    setSelectedVariant(variant);
    setSelectedImage(variant.images[0]);
    setSelectedSize(null);
  };

  const handleAddToCart = () => {
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const totalStock = selectedVariant.sizes?.reduce((sum, s) => sum + s.stock, 0) ?? 0;
  const isOutOfStock = totalStock === 0;

  const selectedSizeStock = selectedSize
    ? selectedVariant.sizes?.find((s) => s.size === selectedSize)?.stock ?? 0
    : null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap');
        @keyframes fade-up { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pop-in { 0%{transform:scale(0.9);opacity:0} 100%{transform:scale(1);opacity:1} }
        @keyframes shimmer { 0%{background-position:-400px 0} 100%{background-position:400px 0} }
        .fade-up { animation: fade-up 0.5s ease forwards; }
        .img-zoom { transition: transform 0.4s cubic-bezier(0.16,1,0.3,1); }
        .img-zoom:hover { transform: scale(1.04); }
        .tab-line { transition: width 0.25s ease, left 0.25s ease; }
        .qty-btn:active { transform: scale(0.92); }
        .card-hover { transition: border-color 0.2s, transform 0.3s ease; }
        .card-hover:hover { transform: translateY(-4px); border-color: rgba(255,69,0,0.4); }
        .thumb-btn { transition: border-color 0.2s, opacity 0.2s; }
        .thumb-btn:hover { opacity: 1 !important; }
      `}</style>

      <div className="min-h-screen bg-[#080808]" style={{ fontFamily: "'Barlow', sans-serif" }}>
        <NavBar />

        {/* ── BREADCRUMB ── */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-6 pb-2">
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[1px] uppercase text-white/25">
            <Link href="/" className="hover:text-[#ff4500] transition-colors no-underline text-white/25">Home</Link>
            <span>/</span>
            <Link href={`/?category=${product.category}`} className="hover:text-[#ff4500] transition-colors no-underline text-white/25 capitalize">{product.category}</Link>
            <span>/</span>
            <span className="text-white/50 line-clamp-1">{product.name}</span>
          </div>
        </div>

        {/* ── MAIN PRODUCT SECTION ── */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-16">

          {/* ── LEFT: IMAGE GALLERY ── */}
          <div className="flex flex-col-reverse lg:flex-row gap-4 fade-up">

            {/* Thumbnails */}
            <div className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-y-auto lg:max-h-[560px] pb-1 lg:pb-0" style={{ scrollbarWidth: 'none' }}>
              {selectedVariant.images?.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`thumb-btn relative flex-shrink-0 w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-md overflow-hidden border-2 bg-transparent p-0 cursor-pointer transition-all
                    ${selectedImage === img
                      ? 'border-[#ff4500] opacity-100'
                      : 'border-white/[0.08] opacity-50'
                    }`}
                >
                  <Image src={img} alt={`View ${idx + 1}`} fill className="object-cover" />
                </button>
              ))}

              {/* Variant color thumbnails */}
              {product.variants.map((variant, idx) => (
                <button
                  key={`variant-${idx}`}
                  onClick={() => handleVariantChange(variant)}
                  className={`thumb-btn relative flex-shrink-0 w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-md overflow-hidden border-2 bg-transparent p-0 cursor-pointer transition-all
                    ${selectedVariant.color === variant.color
                      ? 'border-[#ff4500] opacity-100'
                      : 'border-white/[0.08] opacity-40'
                    }`}
                >
                 <Image src={variant.images[0]} alt={variant.color} fill className="object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-black/60 py-0.5">
                    <p className="text-white text-[8px] font-bold text-center tracking-[0.5px] truncate px-1">{variant.color}</p>
                  </div>
                </button>
              ))}
            </div>

            {/* Main image */}
            <div
              className="relative flex-1 aspect-square rounded-lg overflow-hidden bg-[#111] border border-white/[0.06] cursor-crosshair"
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setZoomPos(null)}
            >
              <Image
                src={selectedImage}
                alt={product.name}
                fill
                priority
                className="object-cover img-zoom"
                style={zoomPos ? { transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`, transform: 'scale(1.5)' } : {}}
              />

              {/* Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
                {isOutOfStock && (
                  <span className="bg-black/80 text-white/60 text-[10px] font-bold tracking-[1px] uppercase px-2.5 py-1 rounded-sm">Sold Out</span>
                )}
                {!isOutOfStock && totalStock <= 5 && (
                  <span className="bg-[#ff4500] text-white text-[10px] font-bold tracking-[1px] uppercase px-2.5 py-1 rounded-sm">
                    Only {totalStock} left
                  </span>
                )}
              </div>

              {/* Zoom hint */}
              {!zoomPos && (
                <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white/40 text-[10px] font-semibold tracking-[1px] uppercase px-2.5 py-1.5 rounded-sm pointer-events-none">
                  Hover to zoom
                </div>
              )}
            </div>
          </div>

          {/* ── RIGHT: PRODUCT INFO ── */}
          <div className="lg:sticky lg:top-24 self-start space-y-6 fade-up" style={{ animationDelay: '0.1s' }}>

            {/* Title + category */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[#ff4500] text-[10px] font-bold tracking-[2px] uppercase">{product.category}</span>
                {product.isFeatured && (
                  <span className="bg-white/[0.06] border border-white/10 text-white/50 text-[10px] font-bold tracking-[1px] uppercase px-2 py-0.5 rounded-sm">Featured</span>
                )}
              </div>
              <h1
                className="text-white leading-tight mb-3"
                style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(32px, 5vw, 52px)', letterSpacing: '1px' }}
              >
                {product.name}
              </h1>

              {/* Rating placeholder */}
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} width="14" height="14" viewBox="0 0 24 24" fill={i < 4 ? '#ff4500' : 'none'} stroke="#ff4500" strokeWidth="1.5">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                    </svg>
                  ))}
                </div>
                <span className="text-white/30 text-[12px]">(4.0)</span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3 py-3 border-y border-white/[0.06]">
              {discountedVariants?.[0]?.discountedPrice &&
               discountedVariants[0].discountedPrice < selectedVariant.price ? (
                <>
                  <span
                    className="text-[#ff4500]"
                    style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '40px', letterSpacing: '1px' }}
                  >
                    Rs {discountedVariants[0].discountedPrice.toFixed(2)}
                  </span>
                  <span className="text-white/30 text-[18px] line-through">
                    Rs {selectedVariant.price.toLocaleString()}
                  </span>
                  <span className="bg-[rgba(255,69,0,0.12)] border border-[rgba(255,69,0,0.3)] text-[#ff6a2f] text-[11px] font-bold tracking-[1px] uppercase px-2.5 py-1 rounded-sm">
                    Save {Math.round((1 - discountedVariants[0].discountedPrice / selectedVariant.price) * 100)}%
                  </span>
                </>
              ) : (
                <span
                  className="text-white"
                  style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '40px', letterSpacing: '1px' }}
                >
                  Rs {selectedVariant.price.toLocaleString()}
                </span>
              )}
            </div>

            {/* Color selector */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-white/50 text-[11px] font-bold tracking-[2px] uppercase">Color</p>
                <p className="text-white text-[13px] font-semibold">{selectedVariant.color}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleVariantChange(variant)}
                    className={`px-4 py-2 rounded-sm text-[12px] font-bold tracking-[1px] uppercase border transition-all bg-transparent cursor-pointer
                      ${selectedVariant.color === variant.color
                        ? 'border-[#ff4500] text-[#ff4500] bg-[rgba(255,69,0,0.08)]'
                        : 'border-white/[0.1] text-white/40 hover:border-white/25 hover:text-white/70'
                      }`}
                  >
                    {variant.color}
                  </button>
                ))}
              </div>
            </div>

            {/* Size selector */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-white/50 text-[11px] font-bold tracking-[2px] uppercase">Size</p>
                {selectedSize && selectedSizeStock !== null && (
                  <p className={`text-[11px] font-semibold ${selectedSizeStock <= 3 ? 'text-[#ff4500]' : 'text-white/30'}`}>
                    {selectedSizeStock <= 3 ? `Only ${selectedSizeStock} left` : `${selectedSizeStock} in stock`}
                  </p>
                )}
                {!selectedSize && (
                  <button className="text-[11px] text-white/25 hover:text-white/50 transition-colors bg-transparent border-none cursor-pointer p-0 underline">
                    Size guide
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedVariant.sizes?.map((sizeObj) => (
                  <button
                    key={sizeObj.size}
                    disabled={sizeObj.stock === 0}
                    onClick={() => setSelectedSize(sizeObj.size)}
                    className={`relative w-14 h-12 rounded-sm text-[12px] font-bold tracking-[1px] uppercase border transition-all bg-transparent cursor-pointer
                      ${sizeObj.stock === 0
                        ? 'border-white/[0.05] text-white/15 cursor-not-allowed'
                        : selectedSize === sizeObj.size
                          ? 'border-[#ff4500] text-[#ff4500] bg-[rgba(255,69,0,0.08)]'
                          : 'border-white/[0.1] text-white/40 hover:border-white/25 hover:text-white/70'
                      }`}
                  >
                    {sizeObj.size}
                    {sizeObj.stock === 0 && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-full h-px bg-white/10 rotate-45 absolute" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {!selectedSize && (
                <p className="text-white/20 text-[11px] mt-2">Please select a size</p>
              )}
            </div>

            {/* Quantity */}
            <div>
              <p className="text-white/50 text-[11px] font-bold tracking-[2px] uppercase mb-3">Quantity</p>
              <div className="flex items-center gap-0 border border-white/[0.1] rounded-sm w-fit">
                <button
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  className="qty-btn w-11 h-11 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.05] transition-all bg-transparent border-none cursor-pointer text-lg font-light"
                >
                  −
                </button>
                <span
                  className="w-12 text-center text-white text-[15px] font-bold border-x border-white/[0.1] h-11 flex items-center justify-center"
                  style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '2px' }}
                >
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((prev) => prev + 1)}
                  className="qty-btn w-11 h-11 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.05] transition-all bg-transparent border-none cursor-pointer text-lg font-light"
                >
                  +
                </button>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock || !selectedSize}
                className={`flex-1 flex items-center justify-center gap-2 py-4 text-[13px] font-bold tracking-[1.5px] uppercase rounded-sm border-none transition-all cursor-pointer
                  ${isOutOfStock
                    ? 'bg-white/[0.05] text-white/20 cursor-not-allowed'
                    : !selectedSize
                      ? 'bg-white/[0.05] text-white/30 cursor-not-allowed'
                      : addedToCart
                        ? 'bg-[#1a6b3a] text-white'
                        : 'bg-[#ff4500] hover:bg-[#e03d00] text-white hover:-translate-y-0.5 active:scale-95'
                  }`}
              >
                {addedToCart ? (
                  <>
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M2 7l3.5 3.5L12 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Added to Cart
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" />
                    </svg>
                    {isOutOfStock ? 'Out of Stock' : !selectedSize ? 'Select a Size' : 'Add to Cart'}
                  </>
                )}
              </button>

              <button
                disabled={isOutOfStock || !selectedSize}
                className={`flex-1 py-4 text-[13px] font-bold tracking-[1.5px] uppercase rounded-sm transition-all cursor-pointer
                  ${isOutOfStock || !selectedSize
                    ? 'bg-transparent border border-white/[0.06] text-white/20 cursor-not-allowed'
                    : 'bg-transparent border border-[#ff4500] text-[#ff4500] hover:bg-[#ff4500] hover:text-white hover:-translate-y-0.5 active:scale-95'
                  }`}
              >
                Buy Now
              </button>
            </div>

            {/* Trust signals */}
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/[0.06]">
              {[
                { icon: '↩', label: '30-Day Returns' },
                { icon: '🚚', label: 'Free Shipping' },
                { icon: '🔒', label: 'Secure Payment' },
              ].map(({ icon, label }) => (
                <div key={label} className="flex flex-col items-center gap-1.5 py-3 rounded-md bg-white/[0.02] border border-white/[0.05]">
                  <span className="text-[18px]">{icon}</span>
                  <span className="text-white/30 text-[10px] font-semibold tracking-[1px] uppercase text-center">{label}</span>
                </div>
              ))}
            </div>

            {/* Tabs: Description / Details / Shipping */}
            <div className="border border-white/[0.06] rounded-lg overflow-hidden">
              <div className="flex border-b border-white/[0.06]">
                {(['description', 'details', 'shipping'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-3 text-[11px] font-bold tracking-[1.5px] uppercase transition-all bg-transparent border-none cursor-pointer
                      ${activeTab === tab
                        ? 'text-[#ff4500] bg-[rgba(255,69,0,0.06)]'
                        : 'text-white/30 hover:text-white/60 hover:bg-white/[0.02]'
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div className="p-4 text-white/45 text-[13px] leading-relaxed min-h-[80px]">
                {activeTab === 'description' && <p>{product.description}</p>}
                {activeTab === 'details' && (
                  <ul className="space-y-1.5">
                    <li className="flex justify-between"><span className="text-white/30">Category</span><span className="capitalize">{product.category}</span></li>
                    <li className="flex justify-between"><span className="text-white/30">Color</span><span>{selectedVariant.color}</span></li>
                    <li className="flex justify-between"><span className="text-white/30">Material</span><span>Premium Fabric</span></li>
                    <li className="flex justify-between"><span className="text-white/30">Fit</span><span>Athletic Cut</span></li>
                  </ul>
                )}
                {activeTab === 'shipping' && (
                  <ul className="space-y-1.5">
                    <li className="flex justify-between"><span className="text-white/30">Standard</span><span>3–5 business days</span></li>
                    <li className="flex justify-between"><span className="text-white/30">Express</span><span>1–2 business days</span></li>
                    <li className="flex justify-between"><span className="text-white/30">Free shipping</span><span>Orders over Rs 5,000</span></li>
                    <li className="flex justify-between"><span className="text-white/30">Returns</span><span>30 days, no questions</span></li>
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── RELATED PRODUCTS ── */}
        {Array.isArray(relatedProducts) && relatedProducts.length > 0 && (
          <div className="max-w-7xl mx-auto px-5 sm:px-8 pb-20 mt-8">
            <div className="flex items-center gap-5 mb-8">
              <div>
                <p className="text-[#ff4500] text-[11px] font-bold tracking-[2px] uppercase mb-1">Explore More</p>
                <h2
                  className="text-white text-3xl sm:text-4xl"
                  style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '1px' }}
                >
                  You May Also Like
                </h2>
              </div>
              <div className="flex-1 h-px bg-gradient-to-r from-[rgba(255,69,0,0.4)] to-transparent" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {relatedProducts.map((item) => (
                <Link
                  key={item._id}
                  href={`/productDetail/${item.slug || item._id}`}
                  className="card-hover group bg-[#111] border border-white/[0.06] rounded-lg overflow-hidden no-underline block"
                >
                  <div className="relative aspect-square overflow-hidden bg-[#0f0f0f]">
                    <Image
                      src={item.variants[0].images[0]}
                      alt={item.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="p-3">
                    <p className="text-white text-[13px] font-semibold line-clamp-1 mb-1">{item.name}</p>
                    <p
                      className="text-[#ff4500] text-[16px]"
                      style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '1px' }}
                    >
                      Rs {item.variants[0].price.toLocaleString()}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}