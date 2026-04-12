'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import Image from 'next/image';
import Link from 'next/link';

interface ICheckoutItem {
  productId: string;
  variantId: string;
  size: string;
  quantity: number;
  name: string;
  originalPrice: number;
  discountedPrice: number;
  appliedPromotions: string[];
  image: string;
}

interface IShippingDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
  country: string;
}

const FIELDS = [
  { name: 'firstName', placeholder: 'First Name', col: 1 },
  { name: 'lastName', placeholder: 'Last Name', col: 1 },
  { name: 'email', placeholder: 'Email Address', type: 'email', col: 2 },
  { name: 'phone', placeholder: 'Phone Number', type: 'tel', col: 1 },
  { name: 'address', placeholder: 'Street Address', col: 2 },
  { name: 'city', placeholder: 'City', col: 1 },
  { name: 'zipCode', placeholder: 'Zip / Postal Code', col: 1 },
  { name: 'country', placeholder: 'Country', col: 1 },
];

export default function Checkout() {
  const [checkoutItem, setCheckoutItem] = useState<ICheckoutItem[]>([]);
  const [defaultAddress, setDefaultAddress] = useState<IShippingDetails | null>(null);
  const [useDefaultAddress, setUseDefaultAddress] = useState(true);
  const [shippingDetails, setShippingDetails] = useState<IShippingDetails>({
    firstName: '', lastName: '', email: '', phone: '',
    address: '', city: '', zipCode: '', country: '',
  });
  const [paymentType, setPaymentType] = useState('COD');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [previousPage, setPreviousPage] = useState('/');
  const [initialized, setInitialized] = useState(false);
  const [activeStep, setActiveStep] = useState<'shipping' | 'payment' | 'review'>('shipping');
  const router = useRouter();

  useEffect(() => {
    const prevRaw = sessionStorage.getItem('prevPage');
    if (prevRaw) {
      try { const p = JSON.parse(prevRaw); setPreviousPage(p?.url ?? p); }
      catch { setPreviousPage(prevRaw); }
    }
    const itemRaw = localStorage.getItem('checkoutItem');
    if (itemRaw) {
      try { setCheckoutItem(JSON.parse(itemRaw)); }
      catch { router.push('/'); return; }
    } else { router.push('/'); return; }
    setInitialized(true);
  }, [router]);

  useEffect(() => {
    const fetchDefaultAddress = async () => {
      try {
        const res = await fetch('/api/user/order', { method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include' });
        const data = await res.json();
        if (res.ok && data?.address) setDefaultAddress(data.address);
        else setUseDefaultAddress(false);
      } catch { setUseDefaultAddress(false); }
    };
    fetchDefaultAddress();
  }, []);

  const totalAmount = checkoutItem.reduce((sum, item) => sum + item.discountedPrice * item.quantity, 0);
  const totalSavings = checkoutItem.reduce((sum, item) => sum + Math.max(0, (item.originalPrice - item.discountedPrice) * item.quantity), 0);
  const totalOriginal = checkoutItem.reduce((sum, item) => sum + item.originalPrice * item.quantity, 0);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingDetails(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: '' }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!checkoutItem.length) { newErrors.general = 'Your cart is empty.'; }
    if (!useDefaultAddress) {
      if (!shippingDetails.firstName.trim()) newErrors.firstName = 'First name is required.';
      if (!shippingDetails.lastName.trim()) newErrors.lastName = 'Last name is required.';
      if (!shippingDetails.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) newErrors.email = 'Invalid email format.';
      if (!shippingDetails.phone.match(/^\d{10}$/)) newErrors.phone = 'Phone must be 10 digits.';
      if (!shippingDetails.address.trim()) newErrors.address = 'Address is required.';
      if (!shippingDetails.city.trim()) newErrors.city = 'City is required.';
      if (!shippingDetails.zipCode.match(/^\d{4,6}$/)) newErrors.zipCode = 'Invalid zip code.';
      if (!shippingDetails.country.trim()) newErrors.country = 'Country is required.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) return;
    if (!checkoutItem.length) return;
    const addressToSend = useDefaultAddress ? defaultAddress : shippingDetails;
    if (!addressToSend?.address) { alert('Please provide a valid shipping address.'); return; }

    const payload = {
      items: checkoutItem.map(item => ({ ...item, price: item.discountedPrice, originalPrice: item.originalPrice, discountedPrice: item.discountedPrice })),
      shippingAddress: addressToSend,
      paymentType,
      totalAmount,
      totalSavings,
    };

    try {
      setLoading(true);
      setServerError(null);
      const res = await fetch('/api/user/order', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (res.ok) {
        toast.success('Order placed successfully!');
        localStorage.removeItem('checkoutItem');
        sessionStorage.removeItem('prevPage');
        setOrderSuccess(true);
        setOrderId(data?.orderId || null);
      } else if (data.errors && typeof data.errors === 'object') {
        setErrors(data.errors);
      } else {
        setServerError(data.error || data.message || 'Something went wrong.');
      }
    } catch { setServerError('Order failed. Please try again.'); }
    finally { setLoading(false); }
  };

  const STEPS = ['shipping', 'payment', 'review'] as const;
  const stepIdx = STEPS.indexOf(activeStep);

  if (!initialized) return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center">
      <svg className="animate-spin" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2.5">
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>
      </svg>
    </div>
  );

  // ── ORDER SUCCESS ──
  if (orderSuccess) return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;600;700&display=swap');
        @keyframes pop-in { 0%{transform:scale(0.7);opacity:0} 80%{transform:scale(1.05)} 100%{transform:scale(1);opacity:1} }
        @keyframes fade-up { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes grid-drift { to { background-position: 0 60px; } }
        .pop-in { animation: pop-in 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
        .fade-up { animation: fade-up 0.5s ease forwards; }
        .grid-bg { animation: grid-drift 25s linear infinite; }
      `}</style>
      <div className="min-h-screen bg-[#080808] flex items-center justify-center px-6 relative overflow-hidden" style={{ fontFamily: "'Barlow',sans-serif" }}>
        <div className="grid-bg absolute inset-0 pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(255,69,0,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,69,0,0.04) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none" style={{ background: "radial-gradient(circle,rgba(34,197,94,0.12) 0%,transparent 65%)", filter: "blur(60px)" }} />

        <div className="relative z-10 text-center max-w-md">
          {/* Success icon */}
          <div className="pop-in w-24 h-24 bg-[rgba(34,197,94,0.1)] border border-[rgba(34,197,94,0.3)] rounded-full flex items-center justify-center mx-auto mb-8">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <path d="M8 20l8 8 16-16" stroke="#22c55e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>

          <div className="fade-up" style={{ animationDelay: '0.2s', opacity: 0 }}>
            <p className="text-[#22c55e] text-[11px] font-bold tracking-[3px] uppercase mb-3">Order Confirmed</p>
            <h1 className="text-white mb-4" style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "clamp(44px,8vw,64px)", letterSpacing: "1px", lineHeight: 1 }}>
              You're All Set!
            </h1>
            <p className="text-white/35 text-[14px] leading-relaxed mb-2">
              Your order has been placed successfully. We'll get it packed and shipped ASAP.
            </p>
            {orderId && (
              <p className="text-white/20 text-[12px] mb-8">
                Order ID: <span className="text-white/50 font-semibold font-mono">{orderId}</span>
              </p>
            )}

            {totalSavings > 0 && (
              <div className="bg-[rgba(34,197,94,0.06)] border border-[rgba(34,197,94,0.2)] rounded-md px-5 py-3 mb-8 inline-block">
                <p className="text-[#22c55e] text-[13px] font-semibold">
                  You saved Rs {totalSavings.toLocaleString()} on this order!
                </p>
              </div>
            )}

            <div className="flex gap-3 justify-center flex-wrap">
              <button
                onClick={() => router.push(previousPage)}
                className="bg-[#ff4500] hover:bg-[#e03d00] text-white text-[12px] font-bold tracking-[1.5px] uppercase px-8 py-3.5 rounded-sm border-none cursor-pointer transition-all hover:-translate-y-0.5"
              >
                Continue Shopping
              </button>
              <button
                onClick={() => router.push('/user')}
                className="bg-transparent border border-white/15 hover:border-white/30 text-white/60 hover:text-white text-[12px] font-bold tracking-[1.5px] uppercase px-8 py-3.5 rounded-sm cursor-pointer transition-all"
              >
                Track Order
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap');
        @keyframes grid-drift { to { background-position: 0 60px; } }
        @keyframes fade-up { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        .grid-bg { animation: grid-drift 25s linear infinite; }
        .fade-up { animation: fade-up 0.4s ease forwards; }
        .input-field {
          width: 100%;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 4px;
          padding: 12px 14px;
          color: #fff;
          font-family: 'Barlow', sans-serif;
          font-size: 13px;
          outline: none;
          transition: border-color 0.2s, background 0.2s;
          box-sizing: border-box;
        }
        .input-field::placeholder { color: rgba(255,255,255,0.2); }
        .input-field:focus { border-color: rgba(255,69,0,0.5); background: rgba(255,255,255,0.06); }
        .input-field:hover:not(:focus) { border-color: rgba(255,255,255,0.14); }
        .input-error { border-color: rgba(239,68,68,0.5) !important; }
        .radio-option { transition: border-color 0.2s, background 0.2s; }
        .radio-option:hover { border-color: rgba(255,69,0,0.3); }
        .place-order-btn { transition: all 0.2s; }
        .place-order-btn:hover:not(:disabled) { background: #e03d00; transform: translateY(-1px); }
        .place-order-btn:active:not(:disabled) { transform: scale(0.98); }
      `}</style>

      <div className="min-h-screen bg-[#080808] relative" style={{ fontFamily: "'Barlow',sans-serif" }}>
        <div className="grid-bg absolute inset-0 pointer-events-none" style={{ backgroundImage: "linear-gradient(rgba(255,69,0,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,69,0,0.04) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-10">

          {/* ── BREADCRUMB ── */}
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[1px] uppercase text-white/20 mb-8">
            <Link href="/" className="hover:text-[#ff4500] transition-colors no-underline text-white/20">Home</Link>
            <span>/</span>
            <Link href="/cart" className="hover:text-[#ff4500] transition-colors no-underline text-white/20">Cart</Link>
            <span>/</span>
            <span className="text-white/45">Checkout</span>
          </div>

          {/* ── HEADER ── */}
          <div className="mb-10">
            <p className="text-[#ff4500] text-[11px] font-bold tracking-[2px] uppercase mb-2">Almost There</p>
            <h1 className="text-white" style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "clamp(36px,6vw,56px)", letterSpacing: "1px", lineHeight: 1 }}>
              Checkout
            </h1>
          </div>

          {/* ── STEP INDICATOR ── */}
          <div className="flex items-center gap-0 mb-10 max-w-sm">
            {STEPS.map((step, i) => (
              <div key={step} className="flex items-center gap-0 flex-1">
                <div className="flex flex-col items-center gap-1.5">
                  <div className={`w-8 h-8 rounded-sm flex items-center justify-center text-[12px] font-bold transition-all
                    ${i < stepIdx ? 'bg-[#22c55e] text-white' : i === stepIdx ? 'bg-[#ff4500] text-white' : 'bg-white/[0.05] text-white/25'}`}>
                    {i < stepIdx ? (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ) : i + 1}
                  </div>
                  <span className={`text-[9px] font-bold tracking-[1.5px] uppercase ${i === stepIdx ? 'text-[#ff4500]' : i < stepIdx ? 'text-[#22c55e]' : 'text-white/20'}`}>
                    {step}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-px mx-2 mb-5 ${i < stepIdx ? 'bg-[#22c55e]' : 'bg-white/[0.08]'}`} />
                )}
              </div>
            ))}
          </div>

          {/* Global errors */}
          {errors.general && (
            <div className="flex items-center gap-2 bg-[rgba(239,68,68,0.08)] border border-[rgba(239,68,68,0.2)] rounded-md px-4 py-3 mb-6">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <p className="text-red-400 text-[12px] font-semibold">{errors.general}</p>
            </div>
          )}
          {serverError && (
            <div className="flex items-center gap-2 bg-[rgba(239,68,68,0.08)] border border-[rgba(239,68,68,0.2)] rounded-md px-4 py-3 mb-6">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" className="flex-shrink-0">
                <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
              </svg>
              <p className="text-red-400 text-[12px] font-semibold">{serverError}</p>
            </div>
          )}

          <div className="grid lg:grid-cols-3 gap-8 items-start">

            {/* ── LEFT: FORM ── */}
            <div className="lg:col-span-2 space-y-6">

              {/* ── SHIPPING ADDRESS ── */}
              <div className="bg-[#111] border border-white/[0.07] rounded-lg p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.25)] rounded-sm flex items-center justify-center flex-shrink-0">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2" strokeLinecap="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
                    </svg>
                  </div>
                  <h2 className="text-white text-[16px] font-bold tracking-[0.5px]">Shipping Address</h2>
                </div>

                {/* Address toggle */}
                <div className="flex flex-col sm:flex-row gap-3 mb-6">
                  {[
                    { value: true, label: 'Use Default Address', icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> },
                    { value: false, label: 'New Address', icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg> },
                  ].map(({ value, label, icon }) => (
                    <button
                      key={label}
                      onClick={() => setUseDefaultAddress(value)}
                      className={`radio-option flex items-center gap-2.5 flex-1 px-4 py-3 border rounded-sm text-[12px] font-bold tracking-[1px] uppercase bg-transparent cursor-pointer transition-all
                        ${useDefaultAddress === value ? 'border-[#ff4500] text-[#ff4500] bg-[rgba(255,69,0,0.06)]' : 'border-white/[0.08] text-white/35'}`}
                    >
                      <span className={`flex-shrink-0 ${useDefaultAddress === value ? 'text-[#ff4500]' : 'text-white/25'}`}>{icon}</span>
                      {label}
                    </button>
                  ))}
                </div>

                {/* Default address display */}
                {useDefaultAddress && defaultAddress && (
                  <div className="bg-white/[0.02] border border-[rgba(255,69,0,0.15)] rounded-md p-4 fade-up">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-[rgba(255,69,0,0.1)] rounded-sm flex items-center justify-center flex-shrink-0 mt-0.5">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2" strokeLinecap="round">
                          <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
                        </svg>
                      </div>
                      <div>
                        <p className="text-white font-semibold text-[14px] mb-0.5">
                          {defaultAddress.firstName} {defaultAddress.lastName}
                        </p>
                        <p className="text-white/40 text-[13px] leading-relaxed">
                          {defaultAddress.address}<br />
                          {defaultAddress.city}, {defaultAddress.zipCode}<br />
                          {defaultAddress.country}
                        </p>
                        <p className="text-white/30 text-[12px] mt-1.5">
                          {defaultAddress.email} · {defaultAddress.phone}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {useDefaultAddress && !defaultAddress && (
                  <div className="bg-[rgba(255,69,0,0.04)] border border-[rgba(255,69,0,0.15)] rounded-md p-4 text-center">
                    <p className="text-white/30 text-[13px]">No default address found.</p>
                    <button onClick={() => setUseDefaultAddress(false)} className="text-[#ff4500] text-[12px] font-bold underline bg-transparent border-none cursor-pointer mt-1">
                      Add a new address
                    </button>
                  </div>
                )}

                {/* New address form */}
                {!useDefaultAddress && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 fade-up">
                    {FIELDS.map((field) => (
                      <div key={field.name} className={field.col === 2 ? 'sm:col-span-2' : ''}>
                        <label className="block text-white/30 text-[10px] font-bold tracking-[1.5px] uppercase mb-1.5">
                          {field.placeholder}
                        </label>
                        <input
                          type={field.type || 'text'}
                          name={field.name}
                          placeholder={field.placeholder}
                          value={(shippingDetails as any)[field.name]}
                          onChange={handleInputChange}
                          className={`input-field ${errors[field.name] ? 'input-error' : ''}`}
                        />
                        {errors[field.name] && (
                          <p className="text-red-400 text-[10px] mt-1">{errors[field.name]}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ── PAYMENT METHOD ── */}
              <div className="bg-[#111] border border-white/[0.07] rounded-lg p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.25)] rounded-sm flex items-center justify-center flex-shrink-0">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2" strokeLinecap="round">
                      <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
                    </svg>
                  </div>
                  <h2 className="text-white text-[16px] font-bold tracking-[0.5px]">Payment Method</h2>
                </div>

                {/* COD option */}
                <button
                  onClick={() => setPaymentType('COD')}
                  className={`w-full flex items-center gap-4 p-4 border rounded-sm bg-transparent cursor-pointer transition-all text-left
                    ${paymentType === 'COD' ? 'border-[#ff4500] bg-[rgba(255,69,0,0.04)]' : 'border-white/[0.08] hover:border-white/20'}`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${paymentType === 'COD' ? 'border-[#ff4500]' : 'border-white/20'}`}>
                    {paymentType === 'COD' && <div className="w-2.5 h-2.5 rounded-full bg-[#ff4500]" />}
                  </div>
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-7 bg-white/[0.06] border border-white/[0.08] rounded-sm flex items-center justify-center">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeLinecap="round">
                        <rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>
                      </svg>
                    </div>
                    <div>
                      <p className="text-white text-[13px] font-semibold">Cash on Delivery</p>
                      <p className="text-white/30 text-[11px]">Pay when your order arrives</p>
                    </div>
                  </div>
                  {paymentType === 'COD' && (
                    <span className="bg-[rgba(255,69,0,0.12)] border border-[rgba(255,69,0,0.3)] text-[#ff6a2f] text-[9px] font-bold tracking-[1px] uppercase px-2 py-0.5 rounded-sm flex-shrink-0">
                      Selected
                    </span>
                  )}
                </button>

                <p className="text-white/20 text-[11px] mt-3 flex items-center gap-1.5">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
                  </svg>
                  More payment methods coming soon
                </p>
              </div>

              {/* ── ORDER ITEMS (mobile visible) ── */}
              <div className="lg:hidden bg-[#111] border border-white/[0.07] rounded-lg p-6">
                <h2 className="text-white text-[16px] font-bold tracking-[0.5px] mb-5">
                  Order Items ({checkoutItem.length})
                </h2>
                <div className="space-y-4">
                  {checkoutItem.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 pb-4 border-b border-white/[0.05] last:border-0 last:pb-0">
                      <div className="relative w-14 h-14 rounded-md overflow-hidden bg-[#0f0f0f] border border-white/[0.06] flex-shrink-0">
                        <Image src={item.image || '/placeholder.png'} alt={item.name} fill className="object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white text-[13px] font-semibold line-clamp-1">{item.name}</p>
                        <p className="text-white/30 text-[11px]">Size: {item.size} · Qty: {item.quantity}</p>
                      </div>
                      <span className="text-white text-[14px] font-semibold flex-shrink-0" style={{ fontFamily: "'Bebas Neue',sans-serif", letterSpacing: "1px" }}>
                        Rs {(item.discountedPrice * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── RIGHT: ORDER SUMMARY ── */}
            <div className="lg:sticky lg:top-24 space-y-4">

              {/* Items */}
              <div className="bg-[#111] border border-white/[0.07] rounded-lg p-5">
                <div className="flex items-center gap-2 mb-5">
                  <h2 className="text-white text-[14px] font-bold tracking-[0.5px]">Order Summary</h2>
                  <span className="bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.2)] text-[#ff6a2f] text-[10px] font-bold px-2 py-0.5 rounded-sm">
                    {checkoutItem.length} item{checkoutItem.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {/* Items list — desktop */}
                <div className="hidden lg:block space-y-3 mb-5">
                  {checkoutItem.map((item, i) => {
                    const hasDiscount = item.discountedPrice < item.originalPrice;
                    return (
                      <div key={i} className="flex items-center gap-3 pb-3 border-b border-white/[0.05] last:border-0 last:pb-0">
                        <div className="relative w-14 h-14 rounded-md overflow-hidden bg-[#0f0f0f] border border-white/[0.06] flex-shrink-0">
                          <Image src={item.image || '/placeholder.png'} alt={item.name} fill className="object-cover" />
                          <div className="absolute -top-1 -right-1 w-5 h-5 bg-[#ff4500] rounded-full flex items-center justify-center text-white text-[9px] font-bold">
                            {item.quantity}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-[12px] font-semibold line-clamp-1">{item.name}</p>
                          <p className="text-white/25 text-[10px]">Size: {item.size}</p>
                          {item.appliedPromotions?.length > 0 && (
                            <p className="text-[#ff6a2f] text-[9px] font-bold tracking-[0.5px] uppercase mt-0.5">
                              ✦ {item.appliedPromotions[0]}
                            </p>
                          )}
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-white text-[13px] font-semibold" style={{ fontFamily: "'Bebas Neue',sans-serif", letterSpacing: "1px" }}>
                            Rs {(item.discountedPrice * item.quantity).toLocaleString()}
                          </p>
                          {hasDiscount && (
                            <p className="text-white/25 text-[10px] line-through">
                              Rs {(item.originalPrice * item.quantity).toLocaleString()}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Totals */}
                <div className="space-y-2.5 border-t border-white/[0.06] pt-4">
                  <div className="flex justify-between text-[13px]">
                    <span className="text-white/35">Subtotal</span>
                    <span className="text-white/60">Rs {totalOriginal.toLocaleString()}</span>
                  </div>
                  {totalSavings > 0 && (
                    <div className="flex justify-between text-[13px]">
                      <span className="text-white/35">Discount</span>
                      <span className="text-[#22c55e] font-bold">− Rs {totalSavings.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[13px]">
                    <span className="text-white/35">Shipping</span>
                    <span className="text-[#22c55e] font-semibold">Free</span>
                  </div>
                  <div className="flex justify-between items-baseline border-t border-[rgba(255,69,0,0.2)] pt-3 mt-1">
                    <span className="text-white/50 text-[11px] font-bold tracking-[1.5px] uppercase">Total</span>
                    <span className="text-white" style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "28px", letterSpacing: "1px" }}>
                      Rs {totalAmount.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Savings callout */}
                {totalSavings > 0 && (
                  <div className="mt-4 bg-[rgba(34,197,94,0.06)] border border-[rgba(34,197,94,0.2)] rounded-md px-4 py-2.5">
                    <p className="text-[#22c55e] text-[12px] font-semibold text-center">
                      🎉 You're saving Rs {totalSavings.toLocaleString()}!
                    </p>
                  </div>
                )}
              </div>

              {/* Place order CTA */}
              <button
                onClick={handlePlaceOrder}
                disabled={loading}
                className="place-order-btn w-full bg-[#ff4500] text-white py-4 text-[13px] font-bold tracking-[1.5px] uppercase rounded-sm border-none cursor-pointer disabled:bg-white/[0.05] disabled:text-white/20 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>
                    </svg>
                    Placing Order...
                  </span>
                ) : `Place Order · Rs ${totalAmount.toLocaleString()}`}
              </button>

              {/* Trust */}
              <div className="bg-[#111] border border-white/[0.06] rounded-lg p-4 space-y-2">
                {[
                  { icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2" strokeLinecap="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>, text: "100% Secure checkout" },
                  { icon: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2" strokeLinecap="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/></svg>, text: "30-day hassle-free returns" },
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
        </div>
      </div>
    </>
  );
}