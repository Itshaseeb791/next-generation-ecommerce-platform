'use client';

import { useEffect, useState } from 'react';
import { useCart, CartItem } from '../context/cartcontext';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const CartPage: React.FC = () => {
  const { cartItems, selectedItems, setSelectedItems, updateQuantity, removeItem, fetchCart } = useCart();
  const router = useRouter();
  const [disabledButtons, setDisabledButtons] = useState<{ [key: string]: boolean }>({});

  useEffect(() => { fetchCart(); }, []);
  useEffect(() => { setSelectedItems(cartItems); }, [cartItems]);

  const toggleSelectedItem = (item: CartItem) => {
    const isSelected = selectedItems.find(i => i._id === item._id && i.size === item.size);
    if (isSelected) {
      setSelectedItems(selectedItems.filter(i => i._id !== item._id || i.size !== item.size));
    } else {
      setSelectedItems([...selectedItems, item]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedItems.length === cartItems.length) setSelectedItems([]);
    else setSelectedItems([...cartItems]);
  };

  const handleCheckout = () => {
    if (selectedItems.length === 0) { alert("Please select at least one item to checkout."); return; }
    const checkoutItems = selectedItems.map((item) => ({
      productId: item.productId,
      variantId: item.variantId,
      size: item.size,
      quantity: item.quantity,
      name: item.name,
      originalPrice: item.originalPrice,
      discountedPrice: item.discountedPrice,
      appliedPromotions: item.appliedPromotions,
      image: item.image,
    }));
    localStorage.setItem('checkoutItem', JSON.stringify(checkoutItems));
    sessionStorage.setItem("prevPage", JSON.stringify({ url: window.location.href, timestamp: Date.now() }));
    router.push('/checkOut');
  };

  const total = selectedItems.reduce((sum, item) => sum + item.quantity * item.discountedPrice, 0);
  const totalSavings = selectedItems.reduce((sum, item) => sum + Math.max(0, (item.originalPrice - item.discountedPrice) * item.quantity), 0);
  const allSelected = cartItems.length > 0 && selectedItems.length === cartItems.length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap');
        @keyframes grid-drift { to { background-position: 0 60px; } }
        @keyframes fade-up { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer { 0%{background-position:-600px 0} 100%{background-position:600px 0} }
        .grid-bg { animation: grid-drift 25s linear infinite; }
        .fade-up { animation: fade-up 0.4s ease forwards; }
        .card-item { transition: border-color 0.2s, background 0.2s; }
        .card-item:hover { border-color: rgba(255,69,0,0.25) !important; }
        .qty-btn { transition: all 0.15s; }
        .qty-btn:active { transform: scale(0.88); }
        .checkout-btn { transition: all 0.2s; }
        .checkout-btn:hover:not(:disabled) { background: #e03d00; transform: translateY(-1px); }
        .checkout-btn:active:not(:disabled) { transform: scale(0.98); }
        .remove-btn { transition: all 0.2s; }
        .remove-btn:hover:not(:disabled) { border-color: rgba(239,68,68,0.4); color: #ef4444; }
        .custom-checkbox { appearance: none; width: 18px; height: 18px; border: 1.5px solid rgba(255,255,255,0.15); border-radius: 4px; background: transparent; cursor: pointer; transition: all 0.15s; flex-shrink: 0; position: relative; }
        .custom-checkbox:checked { background: #ff4500; border-color: #ff4500; }
        .custom-checkbox:checked::after { content: ''; position: absolute; top: 2px; left: 5px; width: 5px; height: 9px; border: 2px solid white; border-top: none; border-left: none; transform: rotate(45deg); }
        .custom-checkbox:hover:not(:checked) { border-color: rgba(255,69,0,0.4); }
      `}</style>

      <div
        className="min-h-screen bg-[#080808] relative"
        style={{ fontFamily: "'Barlow', sans-serif" }}
      >
        {/* Animated grid */}
        <div
          className="grid-bg absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(rgba(255,69,0,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,69,0,0.04) 1px,transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-10">

          {/* ── BREADCRUMB ── */}
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[1px] uppercase text-white/20 mb-8">
            <Link href="/" className="hover:text-[#ff4500] transition-colors no-underline text-white/20">Home</Link>
            <span>/</span>
            <span className="text-white/45">Cart</span>
          </div>

          {/* ── HEADER ── */}
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[#ff4500] text-[11px] font-bold tracking-[2px] uppercase mb-2">Your Selections</p>
              <h1
                className="text-white"
                style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(36px,6vw,56px)", letterSpacing: "1px", lineHeight: 1 }}
              >
                Shopping Cart
              </h1>
            </div>
            {cartItems.length > 0 && (
              <span className="text-white/25 text-[13px]">
                <span className="text-white/50 font-semibold">{cartItems.length}</span> item{cartItems.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* ── EMPTY STATE ── */}
          {cartItems.length === 0 ? (
            <div className="fade-up flex flex-col items-center justify-center py-28 gap-5 border border-white/[0.06] rounded-lg bg-white/[0.01]">
              <div className="w-20 h-20 border border-[rgba(255,69,0,0.2)] rounded-lg flex items-center justify-center">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="rgba(255,69,0,0.4)" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 01-8 0"/>
                </svg>
              </div>
              <div className="text-center">
                <p
                  className="text-white text-3xl mb-2"
                  style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "1px" }}
                >
                  Your Cart Is Empty
                </p>
                <p className="text-white/30 text-[14px]">Looks like you haven't added anything yet.</p>
              </div>
              <Link
                href="/"
                className="mt-2 bg-[#ff4500] hover:bg-[#e03d00] text-white text-[12px] font-bold tracking-[1.5px] uppercase px-8 py-3.5 rounded-sm no-underline transition-colors"
              >
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8 items-start">

              {/* ── CART ITEMS ── */}
              <div className="lg:col-span-2 space-y-3">

                {/* Select all bar */}
                <div className="flex items-center justify-between px-4 py-3 bg-white/[0.02] border border-white/[0.06] rounded-md">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      className="custom-checkbox"
                    />
                    <span className="text-white/40 text-[12px] font-semibold tracking-[1px] uppercase">
                      Select All ({cartItems.length})
                    </span>
                  </label>
                  {selectedItems.length > 0 && (
                    <span className="text-[#ff4500] text-[11px] font-bold tracking-[1px] uppercase">
                      {selectedItems.length} selected
                    </span>
                  )}
                </div>

                {/* Items */}
                {cartItems.map((item: CartItem) => {
                  const isSelected = !!selectedItems.find(i => i._id === item._id && i.size === item.size);
                  const isRemoving = !!disabledButtons[`${item._id}-${item.size}`];
                  const hasDiscount = item.discountedPrice < item.originalPrice;
                  const itemKey = `${item._id}-${item.size}`;

                  return (
                    <div
                      key={itemKey}
                      className={`card-item bg-[#111] border rounded-lg p-5 flex flex-col sm:flex-row sm:items-center gap-5 transition-all
                        ${isSelected ? 'border-[rgba(255,69,0,0.3)] bg-[rgba(255,69,0,0.02)]' : 'border-white/[0.06]'}
                        ${isRemoving ? 'opacity-40' : 'opacity-100'}
                      `}
                    >
                      {/* Checkbox + Image + Info */}
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectedItem(item)}
                          className="custom-checkbox"
                        />

                        {/* Image */}
                        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-md overflow-hidden bg-[#0f0f0f] flex-shrink-0 border border-white/[0.06]">
                          <Image
                            src={typeof item.image === 'string' ? item.image : '/placeholder.png'}
                            alt={item.name || 'Product'}
                            fill
                            className="object-cover"
                          />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-[14px] font-semibold line-clamp-1 mb-1">
                            {item?.name || 'Unnamed Product'}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="bg-white/[0.05] border border-white/[0.08] text-white/40 text-[10px] font-bold tracking-[1px] uppercase px-2 py-0.5 rounded-sm">
                              Size: {item.size}
                            </span>
                            {item.appliedPromotions?.length > 0 && item.appliedPromotions.map((promo, i) => (
                              <span key={i} className="bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.25)] text-[#ff6a2f] text-[10px] font-bold tracking-[1px] uppercase px-2 py-0.5 rounded-sm">
                                ✦ {promo}
                              </span>
                            ))}
                          </div>

                          {/* Price */}
                          <div className="flex items-baseline gap-2">
                            <span
                              className={`text-[20px] leading-none ${hasDiscount ? 'text-[#ff4500]' : 'text-white'}`}
                              style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "1px" }}
                            >
                              Rs {(item.discountedPrice ?? 0).toLocaleString()}
                            </span>
                            {hasDiscount && (
                              <span className="text-white/25 text-[12px] line-through">
                                Rs {(item.originalPrice ?? 0).toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Quantity + Remove */}
                      <div className="flex items-center gap-3 flex-shrink-0 sm:flex-col sm:items-end lg:flex-row lg:items-center">

                        {/* Subtotal */}
                        <div className="hidden sm:block text-right mr-2">
                          <p className="text-white/20 text-[9px] font-bold tracking-[1.5px] uppercase">Subtotal</p>
                          <p
                            className="text-white text-[18px] leading-tight"
                            style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "1px" }}
                          >
                            Rs {(item.quantity * item.discountedPrice).toLocaleString()}
                          </p>
                        </div>

                        {/* Qty stepper */}
                        <div className="flex items-center border border-white/[0.1] rounded-sm">
                          <button
                            className="qty-btn w-9 h-9 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.04] bg-transparent border-none cursor-pointer text-lg font-light select-none"
                            onClick={() => updateQuantity({ ...item, quantity: Math.max(item.quantity - 1, 1) })}
                          >
                            −
                          </button>
                          <span
                            className="w-10 text-center text-white border-x border-white/[0.1] h-9 flex items-center justify-center select-none"
                            style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "16px", letterSpacing: "2px" }}
                          >
                            {item.quantity}
                          </span>
                          <button
                            className="qty-btn w-9 h-9 flex items-center justify-center text-white/40 hover:text-white hover:bg-white/[0.04] bg-transparent border-none cursor-pointer text-lg font-light select-none"
                            onClick={() => updateQuantity({ ...item, quantity: item.quantity + 1 })}
                          >
                            +
                          </button>
                        </div>

                        {/* Remove */}
                        <button
                          disabled={isRemoving}
                          className="remove-btn flex items-center gap-1.5 px-3 h-9 rounded-sm text-[11px] font-bold tracking-[1px] uppercase text-white/25 border border-white/[0.08] bg-transparent cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          onClick={() => {
                            setDisabledButtons(prev => ({ ...prev, [itemKey]: true }));
                            removeItem(item).finally(() => {
                              setDisabledButtons(prev => ({ ...prev, [itemKey]: false }));
                            });
                          }}
                        >
                          {isRemoving ? (
                            <svg className="animate-spin" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>
                            </svg>
                          ) : (
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/>
                            </svg>
                          )}
                          {isRemoving ? 'Removing' : 'Remove'}
                        </button>
                      </div>
                    </div>
                  );
                })}

                {/* Continue shopping */}
                <div className="pt-2">
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 text-white/25 hover:text-white/60 text-[12px] font-semibold tracking-[1px] uppercase no-underline transition-colors"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>
                    </svg>
                    Continue Shopping
                  </Link>
                </div>
              </div>

              {/* ── ORDER SUMMARY ── */}
              <div className="lg:sticky lg:top-24 bg-[#111] border border-white/[0.07] rounded-lg p-6 space-y-5">

                <div>
                  <p className="text-[#ff4500] text-[11px] font-bold tracking-[2px] uppercase mb-1">Checkout</p>
                  <h2
                    className="text-white"
                    style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "30px", letterSpacing: "1px", lineHeight: 1 }}
                  >
                    Order Summary
                  </h2>
                </div>

                <div className="space-y-3 border-t border-white/[0.06] pt-5">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-white/40">Items selected</span>
                    <span className="text-white font-semibold">{selectedItems.length} of {cartItems.length}</span>
                  </div>
                  <div className="flex justify-between text-[13px]">
                    <span className="text-white/40">Subtotal</span>
                    <span className="text-white font-semibold">Rs {total.toLocaleString()}</span>
                  </div>
                  {totalSavings > 0 && (
                    <div className="flex justify-between text-[13px]">
                      <span className="text-white/40">You Save</span>
                      <span className="text-[#22c55e] font-bold">− Rs {totalSavings.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[13px]">
                    <span className="text-white/40">Shipping</span>
                    <span className="text-[#22c55e] font-semibold">Free</span>
                  </div>
                </div>

                {/* Total */}
                <div className="border-t border-[rgba(255,69,0,0.2)] pt-5 flex justify-between items-baseline">
                  <span className="text-white/50 text-[12px] font-bold tracking-[1.5px] uppercase">Total</span>
                  <span
                    className="text-white"
                    style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "32px", letterSpacing: "1px" }}
                  >
                    Rs {total.toLocaleString()}
                  </span>
                </div>

                {/* Promo codes placeholder */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Promo code"
                    className="flex-1 bg-white/[0.04] border border-white/[0.08] hover:border-white/15 focus:border-[rgba(255,69,0,0.4)] rounded-sm px-3 py-2.5 text-white text-[12px] outline-none transition-all"
                    style={{ fontFamily: "'Barlow', sans-serif" }}
                  />
                  <button className="bg-white/[0.05] hover:bg-white/[0.08] border border-white/[0.1] text-white/40 hover:text-white text-[11px] font-bold tracking-[1px] uppercase px-4 py-2.5 rounded-sm transition-all bg-transparent cursor-pointer">
                    Apply
                  </button>
                </div>

                {/* Checkout CTA */}
                <button
                  onClick={handleCheckout}
                  disabled={selectedItems.length === 0}
                  className="checkout-btn w-full bg-[#ff4500] text-white py-4 text-[13px] font-bold tracking-[1.5px] uppercase rounded-sm border-none cursor-pointer disabled:bg-white/[0.05] disabled:text-white/20 disabled:cursor-not-allowed"
                >
                  {selectedItems.length === 0
                    ? 'Select Items to Checkout'
                    : `Checkout · Rs ${total.toLocaleString()}`}
                </button>

                {/* Trust signals */}
                <div className="space-y-2 pt-1 border-t border-white/[0.05]">
                  {[
                    { icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>, text: "Secure SSL checkout" },
                    { icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2" strokeLinecap="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>, text: "30-day free returns" },
                    { icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2" strokeLinecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>, text: "Free delivery on all orders" },
                  ].map(({ icon, text }) => (
                    <div key={text} className="flex items-center gap-2.5">
                      {icon}
                      <span className="text-white/25 text-[11px]">{text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CartPage;