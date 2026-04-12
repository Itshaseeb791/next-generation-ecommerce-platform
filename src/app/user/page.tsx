"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

const ADDRESS_FIELDS = [
  { key: "firstName", placeholder: "First Name", col: 1 },
  { key: "lastName", placeholder: "Last Name", col: 1 },
  { key: "email", placeholder: "Email Address", type: "email", col: 2 },
  { key: "phone", placeholder: "Phone Number", type: "tel", col: 1 },
  { key: "address", placeholder: "Street Address", col: 2 },
  { key: "city", placeholder: "City", col: 1 },
  { key: "zipCode", placeholder: "Zip / Postal Code", col: 1 },
  { key: "country", placeholder: "Country", col: 1 },
];

const STATUS_COLORS: Record<string, string> = {
  pending:    "bg-[rgba(234,179,8,0.1)]   border-[rgba(234,179,8,0.3)]   text-yellow-400",
  processing: "bg-[rgba(59,130,246,0.1)]  border-[rgba(59,130,246,0.3)]  text-blue-400",
  shipped:    "bg-[rgba(139,92,246,0.1)]  border-[rgba(139,92,246,0.3)]  text-purple-400",
  delivered:  "bg-[rgba(34,197,94,0.1)]   border-[rgba(34,197,94,0.3)]   text-green-400",
  cancelled:  "bg-[rgba(239,68,68,0.1)]   border-[rgba(239,68,68,0.3)]   text-red-400",
};

type Tab = "orders" | "addresses" | "profile";

const UserProfile = () => {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [order, setOrder] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("orders");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [settingDefaultId, setSettingDefaultId] = useState<string | null>(null);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [savingAddress, setSavingAddress] = useState(false);

  const [newAddress, setNewAddress] = useState({
    firstName: "", lastName: "", email: "", phone: "",
    address: "", city: "", zipCode: "", country: "", isDefault: false,
  });

  useEffect(() => {
    const fetchUser = async () => {
      const res = await fetch("/api/user/profile/address", { method: "GET", headers: { "Content-Type": "application/json" } });
      const data = await res.json();
      if (data.success) setUser(data.user);
      setLoading(false);
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const fetchOrders = async () => {
      const res = await fetch("api/user/orderdetail", { method: "GET", headers: { "Content-Type": "application/json" } });
      const data = await res.json();
      if (data.success) setOrder(data.orders);
    };
    fetchOrders();
  }, []);

  const deleteAddress = async (id: string) => {
    setDeletingId(id);
    const res = await fetch("/api/user/profile/address/delete", {
      method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ addressId: id }),
    });
    const data = await res.json();
    if (data.success) setUser(data.user);
    setDeletingId(null);
  };

  const setDefault = async (id: string) => {
    setSettingDefaultId(id);
    try {
      const res = await fetch("/api/user/profile/address/default", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ addressId: id }),
      });
      const data = await res.json();
      if (data.success) setUser(data.user);
    } catch (err) { console.error(err); }
    setSettingDefaultId(null);
  };

  const handleAddAddress = async () => {
    setSavingAddress(true);
    const res = await fetch("/api/user/profile/address", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newAddress),
    });
    const data = await res.json();
    if (data.success) {
      setUser(data.user);
      setShowForm(false);
      setNewAddress({ firstName: "", lastName: "", email: "", phone: "", address: "", city: "", zipCode: "", country: "", isDefault: false });
    }
    setSavingAddress(false);
  };

  const initials = user ? `${user.firstname?.[0] ?? ""}${user.lastname?.[0] ?? ""}`.toUpperCase() : "?";
  const totalSpent = order.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  // ── LOADING ──
  if (loading) return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <svg className="animate-spin" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2.5">
          <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
        </svg>
        <span className="text-white/30 text-[12px] font-bold tracking-[2px] uppercase">Loading Profile...</span>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;500;600;700&display=swap');
        @keyframes grid-drift { to { background-position: 0 60px; } }
        @keyframes fade-up { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        @keyframes orb-pulse { 0%,100%{opacity:.5;transform:scale(1)} 50%{opacity:.8;transform:scale(1.06)} }
        .grid-bg { animation: grid-drift 25s linear infinite; }
        .orb { animation: orb-pulse 6s ease-in-out infinite; }
        .fade-up { animation: fade-up 0.4s ease forwards; }
        .input-field {
          width:100%; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08);
          border-radius:4px; padding:12px 14px; color:#fff;
          font-family:'Barlow',sans-serif; font-size:13px; outline:none;
          transition:border-color 0.2s,background 0.2s; box-sizing:border-box;
        }
        .input-field::placeholder{color:rgba(255,255,255,0.2);}
        .input-field:focus{border-color:rgba(255,69,0,0.5);background:rgba(255,255,255,0.06);}
        .input-field:hover:not(:focus){border-color:rgba(255,255,255,0.14);}
        .tab-btn{transition:all 0.2s;}
        .addr-card{transition:border-color 0.2s,background 0.2s;}
        .addr-card:hover{border-color:rgba(255,69,0,0.25);}
        .order-card{transition:border-color 0.2s;}
        .order-card:hover{border-color:rgba(255,69,0,0.25);}
        .custom-checkbox{appearance:none;width:17px;height:17px;border:1.5px solid rgba(255,255,255,0.15);border-radius:3px;background:transparent;cursor:pointer;transition:all 0.15s;flex-shrink:0;position:relative;}
        .custom-checkbox:checked{background:#ff4500;border-color:#ff4500;}
        .custom-checkbox:checked::after{content:'';position:absolute;top:1px;left:4px;width:5px;height:9px;border:2px solid white;border-top:none;border-left:none;transform:rotate(45deg);}
      `}</style>

      <div className="min-h-screen bg-[#080808] relative" style={{ fontFamily: "'Barlow', sans-serif" }}>

        {/* Grid bg */}
        <div className="grid-bg absolute inset-0 pointer-events-none" style={{
          backgroundImage: "linear-gradient(rgba(255,69,0,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(255,69,0,0.04) 1px,transparent 1px)",
          backgroundSize: "60px 60px",
        }} />

        {/* Orbs */}
        <div className="orb absolute -top-32 -left-16 w-[400px] h-[400px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle,rgba(255,69,0,0.2) 0%,transparent 65%)", filter: "blur(60px)" }} />
        <div className="orb absolute -bottom-32 -right-16 w-[350px] h-[350px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle,rgba(255,140,0,0.12) 0%,transparent 65%)", filter: "blur(50px)", animationDelay: "3s" }} />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-10">

          {/* ── BREADCRUMB ── */}
          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[1px] uppercase text-white/20 mb-8">
            <Link href="/" className="hover:text-[#ff4500] transition-colors no-underline text-white/20">Home</Link>
            <span>/</span>
            <span className="text-white/45">My Account</span>
          </div>

          {/* ── PROFILE HERO ── */}
          <div className="fade-up bg-[#111] border border-white/[0.07] rounded-lg p-6 sm:p-8 mb-8 relative overflow-hidden">
            {/* Diagonal accent */}
            <div className="absolute top-0 right-0 w-0 h-0 pointer-events-none"
              style={{ borderStyle: "solid", borderWidth: "0 180px 120px 0", borderColor: "transparent rgba(255,69,0,0.04) transparent transparent" }} />

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg bg-[rgba(255,69,0,0.1)] border-2 border-[rgba(255,69,0,0.3)] flex items-center justify-center"
                  style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "36px", letterSpacing: "2px", color: "#ff4500" }}>
                  {initials}
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#22c55e] rounded-full border-2 border-[#111]" />
              </div>

              {/* Info */}
              <div className="flex-1 text-center sm:text-left">
                <p className="text-[#ff4500] text-[11px] font-bold tracking-[2px] uppercase mb-1">Member Account</p>
                <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(32px,5vw,48px)", letterSpacing: "1px", lineHeight: 1 }}
                  className="text-white mb-1">
                  {user?.firstname} {user?.lastname}
                </h1>
                <p className="text-white/35 text-[14px] mb-4">{user?.email}</p>

                {/* Quick stats */}
                <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
                  {[
                    { label: "Orders", value: order.length },
                    { label: "Addresses", value: user?.addresses?.length ?? 0 },
                    { label: "Total Spent", value: `Rs ${totalSpent.toLocaleString()}` },
                  ].map(({ label, value }) => (
                    <div key={label} className="bg-white/[0.03] border border-white/[0.06] rounded-md px-4 py-2.5 text-center">
                      <span className="block text-white font-bold text-[16px]" style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "1px" }}>
                        {value}
                      </span>
                      <span className="block text-white/30 text-[9px] font-bold tracking-[1.5px] uppercase mt-0.5">{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Logout */}
              <Link
                href="/logout"
                className="flex items-center gap-2 text-white/25 hover:text-white/60 text-[11px] font-bold tracking-[1.5px] uppercase no-underline transition-colors flex-shrink-0"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                Sign Out
              </Link>
            </div>
          </div>

          {/* ── TABS ── */}
          <div className="flex gap-1 bg-white/[0.02] border border-white/[0.06] rounded-md p-1 mb-8 w-fit">
            {([
              { key: "orders", label: "Order History", icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>, count: order.length },
              { key: "addresses", label: "Addresses", icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>, count: user?.addresses?.length ?? 0 },
              { key: "profile", label: "Profile", icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>, count: null },
            ] as const).map(({ key, label, icon, count }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`tab-btn flex items-center gap-2 px-4 py-2.5 rounded-sm text-[12px] font-bold tracking-[1px] uppercase border-none cursor-pointer transition-all
                  ${activeTab === key ? "bg-[#ff4500] text-white" : "bg-transparent text-white/35 hover:text-white/60"}`}
              >
                {icon}
                <span className="hidden sm:inline">{label}</span>
                {count !== null && count > 0 && (
                  <span className={`text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center leading-none
                    ${activeTab === key ? "bg-white/20 text-white" : "bg-white/[0.08] text-white/40"}`}>
                    {count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* ══════════════════════════════════
              TAB: ORDER HISTORY
          ══════════════════════════════════ */}
          {activeTab === "orders" && (
            <div className="fade-up space-y-4">
              {order.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 border border-white/[0.06] rounded-lg bg-white/[0.01] gap-4">
                  <div className="w-16 h-16 border border-[rgba(255,69,0,0.2)] rounded-lg flex items-center justify-center">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,69,0,0.4)" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/>
                    </svg>
                  </div>
                  <div className="text-center">
                    <p className="text-white text-2xl mb-1" style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: "1px" }}>No Orders Yet</p>
                    <p className="text-white/30 text-[13px]">Your order history will appear here.</p>
                  </div>
                  <Link href="/" className="bg-[#ff4500] hover:bg-[#e03d00] text-white text-[12px] font-bold tracking-[1.5px] uppercase px-6 py-3 rounded-sm no-underline transition-colors">
                    Start Shopping
                  </Link>
                </div>
              ) : (
                order.map((ord: any) => {
                  const statusKey = ord.status?.toLowerCase() ?? "pending";
                  const statusClass = STATUS_COLORS[statusKey] ?? STATUS_COLORS.pending;
                  const isExpanded = expandedOrder === ord._id;
                  const savings = ord.totalSavings || 0;

                  return (
                    <div key={ord._id} className="order-card bg-[#111] border border-white/[0.07] rounded-lg overflow-hidden">

                      {/* Order header */}
                      <button
                        onClick={() => setExpandedOrder(isExpanded ? null : ord._id)}
                        className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-transparent border-none cursor-pointer text-left"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                          {/* Order ID */}
                          <div>
                            <p className="text-white/25 text-[9px] font-bold tracking-[2px] uppercase mb-0.5">Order ID</p>
                            <p className="text-white text-[12px] font-mono">{ord._id?.slice(-10).toUpperCase()}</p>
                          </div>

                          {/* Date */}
                          <div>
                            <p className="text-white/25 text-[9px] font-bold tracking-[2px] uppercase mb-0.5">Date</p>
                            <p className="text-white/60 text-[12px]">
                              {new Date(ord.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                            </p>
                          </div>

                          {/* Status */}
                          <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[1px] uppercase px-2.5 py-1 rounded-sm border w-fit ${statusClass}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {ord.status}
                          </span>

                          {/* Payment */}
                          <div className="hidden sm:flex items-center gap-1.5 text-white/30 text-[11px] font-semibold">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                              <rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>
                            </svg>
                            {ord.paymentType}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 flex-shrink-0">
                          <div className="text-right">
                            <p className="text-white/25 text-[9px] font-bold tracking-[2px] uppercase mb-0.5">Total</p>
                            <p className="text-white font-bold" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "22px", letterSpacing: "1px" }}>
                              Rs {ord.totalAmount?.toLocaleString()}
                            </p>
                          </div>
                          <svg
                            width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeLinecap="round"
                            style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}
                          >
                            <polyline points="6 9 12 15 18 9"/>
                          </svg>
                        </div>
                      </button>

                      {/* Expanded order details */}
                      {isExpanded && (
                        <div className="border-t border-white/[0.06] p-5 space-y-5">

                          {/* Items */}
                          <div className="space-y-3">
                            <p className="text-white/30 text-[10px] font-bold tracking-[2px] uppercase">Items</p>
                            {ord.items.map((item: any, i: number) => (
                              <div key={i} className="flex items-center gap-4 p-3 bg-white/[0.02] border border-white/[0.05] rounded-md">
                                <div className="relative w-14 h-14 rounded-md overflow-hidden bg-[#0f0f0f] border border-white/[0.06] flex-shrink-0">
                                  <Image src={item.image || "/placeholder.png"} alt={item.name} fill className="object-cover" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-white text-[13px] font-semibold line-clamp-1">{item.name}</p>
                                  <p className="text-white/30 text-[11px]">Size: {item.size} · Qty: {item.quantity}</p>
                                  {item.appliedPromotions?.length > 0 && (
                                    <p className="text-[#ff6a2f] text-[10px] font-bold mt-0.5">✦ {item.appliedPromotions[0]}</p>
                                  )}
                                </div>
                                <span className="text-white flex-shrink-0" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "18px", letterSpacing: "1px" }}>
                                  Rs {item.price?.toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </div>

                          {/* Savings + shipping in 2 col */}
                          <div className="grid sm:grid-cols-2 gap-4">

                            {/* Savings */}
                            {savings > 0 && (
                              <div className="bg-[rgba(34,197,94,0.06)] border border-[rgba(34,197,94,0.2)] rounded-md p-3">
                                <p className="text-[#22c55e] text-[11px] font-bold tracking-[1px] uppercase mb-0.5">You Saved</p>
                                <p className="text-[#22c55e] font-bold" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "22px" }}>
                                  Rs {savings.toLocaleString()}
                                </p>
                              </div>
                            )}

                            {/* Shipping address */}
                            <div className="bg-white/[0.02] border border-white/[0.05] rounded-md p-3">
                              <p className="text-white/30 text-[10px] font-bold tracking-[2px] uppercase mb-1.5">Shipped To</p>
                              <p className="text-white/60 text-[12px] leading-relaxed">
                                {ord.shippingAddress?.firstName} {ord.shippingAddress?.lastName}<br />
                                {ord.shippingAddress?.address}, {ord.shippingAddress?.city}<br />
                                {ord.shippingAddress?.zipCode}, {ord.shippingAddress?.country}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* ══════════════════════════════════
              TAB: ADDRESSES
          ══════════════════════════════════ */}
          {activeTab === "addresses" && (
            <div className="fade-up space-y-5">

              {/* Add address button */}
              {!showForm && (
                <button
                  onClick={() => setShowForm(true)}
                  className="flex items-center gap-2 bg-[#ff4500] hover:bg-[#e03d00] text-white text-[12px] font-bold tracking-[1.5px] uppercase px-5 py-3 rounded-sm border-none cursor-pointer transition-all hover:-translate-y-0.5"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                  </svg>
                  Add New Address
                </button>
              )}

              {/* Address form */}
              {showForm && (
                <div className="bg-[#111] border border-[rgba(255,69,0,0.2)] rounded-lg p-6 fade-up">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-8 h-8 bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.25)] rounded-sm flex items-center justify-center">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2" strokeLinecap="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
                      </svg>
                    </div>
                    <h3 className="text-white text-[16px] font-bold">New Address</h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                    {ADDRESS_FIELDS.map((field) => (
                      <div key={field.key} className={field.col === 2 ? "sm:col-span-2" : ""}>
                        <label className="block text-white/30 text-[10px] font-bold tracking-[1.5px] uppercase mb-1.5">
                          {field.placeholder}
                        </label>
                        <input
                          type={field.type || "text"}
                          placeholder={field.placeholder}
                          value={(newAddress as any)[field.key]}
                          onChange={(e) => setNewAddress({ ...newAddress, [field.key]: e.target.value })}
                          className="input-field"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-white/[0.06]">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newAddress.isDefault}
                        onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
                        className="custom-checkbox"
                      />
                      <span className="text-white/40 text-[12px] font-semibold">Set as default address</span>
                    </label>

                    <div className="flex gap-2">
                      <button
                        onClick={handleAddAddress}
                        disabled={savingAddress}
                        className="flex items-center gap-2 bg-[#ff4500] hover:bg-[#e03d00] text-white text-[12px] font-bold tracking-[1.5px] uppercase px-5 py-2.5 rounded-sm border-none cursor-pointer transition-all disabled:opacity-50"
                      >
                        {savingAddress ? (
                          <svg className="animate-spin" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4"/>
                          </svg>
                        ) : (
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                            <path d="M2 6l3 3 5-5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                        {savingAddress ? "Saving..." : "Save Address"}
                      </button>
                      <button
                        onClick={() => setShowForm(false)}
                        className="bg-transparent border border-white/[0.1] text-white/35 hover:text-white hover:border-white/25 text-[12px] font-bold tracking-[1px] uppercase px-5 py-2.5 rounded-sm cursor-pointer transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Address list */}
              {user?.addresses?.length === 0 && !showForm ? (
                <div className="flex flex-col items-center justify-center py-20 border border-white/[0.06] rounded-lg bg-white/[0.01] gap-3">
                  <div className="w-14 h-14 border border-[rgba(255,69,0,0.2)] rounded-lg flex items-center justify-center">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,69,0,0.4)" strokeWidth="1.5" strokeLinecap="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
                    </svg>
                  </div>
                  <p className="text-white/30 text-[13px]">No saved addresses yet.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {user?.addresses?.map((addr: any) => (
                    <div
                      key={addr._id}
                      className={`addr-card relative bg-[#111] border rounded-lg p-5 space-y-4
                        ${addr.isDefault ? "border-[rgba(255,69,0,0.3)] bg-[rgba(255,69,0,0.02)]" : "border-white/[0.07]"}`}
                    >
                      {/* Default badge */}
                      {addr.isDefault && (
                        <span className="absolute top-3 right-3 bg-[rgba(255,69,0,0.12)] border border-[rgba(255,69,0,0.3)] text-[#ff6a2f] text-[9px] font-bold tracking-[1.5px] uppercase px-2.5 py-1 rounded-sm">
                          Default
                        </span>
                      )}

                      {/* Address icon */}
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 bg-white/[0.04] border border-white/[0.07] rounded-sm flex items-center justify-center flex-shrink-0 mt-0.5">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,69,0,0.5)" strokeWidth="2" strokeLinecap="round">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
                          </svg>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-white text-[14px] font-semibold">{addr.firstName} {addr.lastName}</p>
                          <p className="text-white/35 text-[12px]">{addr.email}</p>
                          <p className="text-white/35 text-[12px]">{addr.phone}</p>
                          <p className="text-white/50 text-[12px] leading-relaxed pt-1">
                            {addr.address}<br />
                            {addr.city}, {addr.zipCode}<br />
                            {addr.country}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-1 border-t border-white/[0.05]">
                        {!addr.isDefault && (
                          <button
                            onClick={() => setDefault(addr._id)}
                            disabled={settingDefaultId === addr._id}
                            className="flex items-center gap-1.5 flex-1 justify-center py-2 text-[11px] font-bold tracking-[1px] uppercase border border-white/[0.1] hover:border-[rgba(255,69,0,0.4)] text-white/35 hover:text-[#ff4500] rounded-sm bg-transparent cursor-pointer transition-all disabled:opacity-40"
                          >
                            {settingDefaultId === addr._id ? (
                              <svg className="animate-spin" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M2 12h4M18 12h4"/>
                              </svg>
                            ) : (
                              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                <path d="M2 5l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            )}
                            Set Default
                          </button>
                        )}
                        <button
                          onClick={() => deleteAddress(addr._id)}
                          disabled={deletingId === addr._id}
                          className="flex items-center gap-1.5 flex-1 justify-center py-2 text-[11px] font-bold tracking-[1px] uppercase border border-white/[0.08] hover:border-[rgba(239,68,68,0.4)] text-white/25 hover:text-red-400 rounded-sm bg-transparent cursor-pointer transition-all disabled:opacity-40"
                        >
                          {deletingId === addr._id ? (
                            <svg className="animate-spin" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M2 12h4M18 12h4"/>
                            </svg>
                          ) : (
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6M14 11v6"/>
                            </svg>
                          )}
                          {deletingId === addr._id ? "Removing..." : "Delete"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════
              TAB: PROFILE INFO
          ══════════════════════════════════ */}
          {activeTab === "profile" && (
            <div className="fade-up max-w-lg">
              <div className="bg-[#111] border border-white/[0.07] rounded-lg p-6 space-y-4">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-[rgba(255,69,0,0.1)] border border-[rgba(255,69,0,0.25)] rounded-sm flex items-center justify-center">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff4500" strokeWidth="2" strokeLinecap="round">
                      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
                    </svg>
                  </div>
                  <h3 className="text-white text-[16px] font-bold">Account Details</h3>
                </div>

                {[
                  { label: "First Name", value: user?.firstname },
                  { label: "Last Name", value: user?.lastname },
                  { label: "Email", value: user?.email },
                  { label: "Role", value: user?.role ?? "Customer" },
                  { label: "Member Since", value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—" },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-3 border-b border-white/[0.05] last:border-0">
                    <span className="text-white/30 text-[11px] font-bold tracking-[1.5px] uppercase">{label}</span>
                    <span className="text-white/70 text-[13px] font-medium capitalize">{value ?? "—"}</span>
                  </div>
                ))}

                <div className="pt-2">
                  <Link
                    href="/forgotpassword"
                    className="flex items-center gap-2 text-[#ff4500] hover:text-[#e03d00] text-[12px] font-bold tracking-[1px] uppercase no-underline transition-colors"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
                    </svg>
                    Change Password
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default UserProfile;