'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../context/cartcontext';

const Navbar: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const { cartItems, fetchCart } = useCart();
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/auth/checkToken');
        const data = await res.json();
        if (data?.isLoggedIn) {
          setIsLoggedIn(true);
          setUserId(data.userId);
        } else {
          setIsLoggedIn(false);
        }
      } catch (error: any) {
        console.error('Auth error:', error.message);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (userId) fetchCart();
  }, [userId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    router.push(value.trim() ? `/?search=${encodeURIComponent(value.trim())}` : '/');
  };

  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Barlow:wght@400;600;700&display=swap');
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:.2} }
        .live-dot { animation: blink 1.2s infinite; }
        .nav-link-line::after {
          content:''; position:absolute; left:0; bottom:-2px;
          width:0; height:1.5px; background:#ff4500;
          transition: width 0.25s ease;
        }
        .nav-link-line:hover::after { width:100%; }
        .search-input::placeholder { color: rgba(255,255,255,0.25); }
        .search-input:focus { outline: none; }
        .dropdown-menu {
          opacity:0; visibility:hidden; transform: translateY(6px);
          transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
        }
        .dropdown-trigger:hover .dropdown-menu {
          opacity:1; visibility:visible; transform: translateY(0);
        }
        .icon-btn { transition: color 0.2s, background 0.2s; }
        .icon-btn:hover { color: #ff4500; }
        .mobile-menu {
          max-height: 0; overflow: hidden;
          transition: max-height 0.35s cubic-bezier(0.16,1,0.3,1);
        }
        .mobile-menu.open { max-height: 400px; }
      `}</style>

      <nav
        style={{ fontFamily: "'Barlow', sans-serif" }}
        className="sticky top-0 z-50 w-full bg-[#080808]/95 backdrop-blur-xl border-b border-[rgba(255,69,0,0.15)]"
      >
        {/* ── TOP BAR ── */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">

          {/* ── LEFT: Logo + Nav links ── */}
          <div className="flex items-center gap-8 flex-shrink-0">
            <Link
              href="/"
              style={{ fontFamily: "'Bebas Neue', sans-serif", letterSpacing: '3px' }}
              className="text-white text-[22px] hover:text-[#ff4500] transition-colors"
            >
              WEAR<span className="text-[#ff4500]">X</span>
            </Link>

            <div className="hidden md:flex items-center gap-7">
              <Link
                href="/"
                className="nav-link-line relative text-white/50 hover:text-white text-[12px] font-semibold tracking-[1.5px] uppercase transition-colors no-underline"
              >
                Home
              </Link>

              {/* Category dropdown */}
              <div className="dropdown-trigger relative">
                <span className="nav-link-line relative text-white/50 hover:text-white text-[12px] font-semibold tracking-[1.5px] uppercase transition-colors cursor-pointer flex items-center gap-1">
                  Category
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                    <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
                  </svg>
                </span>
                <div className="dropdown-menu absolute left-0 top-full mt-3 bg-[#111] border border-[rgba(255,69,0,0.2)] rounded-lg min-w-[160px] p-1.5 shadow-xl shadow-black/50">
                  {[
                    { label: 'Men', href: '/?category=men' },
                    { label: 'Women', href: '/?category=women' },
                    { label: 'Accessories', href: '/?category=accessories' },
                  ].map(({ label, href }) => (
                    <Link
                      key={label}
                      href={href}
                      className="block px-4 py-2.5 text-[12px] font-semibold tracking-[1px] uppercase text-white/50 hover:text-white hover:bg-[rgba(255,69,0,0.08)] rounded-md transition-all no-underline"
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── CENTER: Search ── */}
          <div className="hidden md:flex flex-1 max-w-sm mx-6">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={handleChange}
                className="search-input w-full bg-white/[0.05] border border-white/[0.08] hover:border-[rgba(255,69,0,0.3)] focus:border-[rgba(255,69,0,0.5)] focus:bg-white/[0.07] rounded-md pl-10 pr-4 py-2.5 text-white text-[13px] transition-all"
              />
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 flex-shrink-0" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
            </div>
          </div>

          {/* ── RIGHT: Icons ── */}
          <div className="flex items-center gap-1 flex-shrink-0">

            {/* Mobile search toggle */}
            <button
              onClick={() => setMobileSearch(v => !v)}
              className="md:hidden icon-btn p-2.5 rounded-md text-white/50 bg-transparent border-none cursor-pointer"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
              </svg>
            </button>

            {/* Cart */}
            <Link
              href="/cart"
              className="icon-btn relative p-2.5 rounded-md text-white/50 no-underline"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
              {totalItems > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-[#ff4500] text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full leading-none">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* Login / Logout */}
            {isLoggedIn ? (
              <Link href="/logout" className="icon-btn p-2.5 rounded-md text-white/50 no-underline">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M10.5 3a.5.5 0 000 1h2.793L9.146 8.146a.5.5 0 00.708.708L14 4.707V7.5a.5.5 0 001 0v-4A.5.5 0 0014.5 3h-4z"/>
                  <path d="M4.5 3A1.5 1.5 0 003 4.5v7A1.5 1.5 0 004.5 13h6a1.5 1.5 0 001.5-1.5V10a.5.5 0 00-1 0v1.5a.5.5 0 01-.5.5h-6a.5.5 0 01-.5-.5v-7a.5.5 0 01.5-.5h6a.5.5 0 01.5.5V6a.5.5 0 001 0V4.5A1.5 1.5 0 0010.5 3h-6z"/>
                </svg>
              </Link>
            ) : (
              <Link href="/login" className="icon-btn p-2.5 rounded-md text-white/50 no-underline">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M3.5 3A1.5 1.5 0 002 4.5v7A1.5 1.5 0 003.5 13h6a1.5 1.5 0 001.5-1.5V10a.5.5 0 00-1 0v1.5a.5.5 0 01-.5.5h-6a.5.5 0 01-.5-.5v-7a.5.5 0 01.5-.5h6a.5.5 0 01.5.5V6a.5.5 0 001 0V4.5A1.5 1.5 0 009.5 3h-6z"/>
                  <path d="M13.354 7.646a.5.5 0 00-.708.708L14.293 10H9.5a.5.5 0 000 1h4.793l-1.647 1.646a.5.5 0 00.708.708l2.5-2.5a.5.5 0 000-.708l-2.5-2.5z"/>
                </svg>
              </Link>
            )}

            {/* Profile */}
            <Link href="/user" className="icon-btn p-2.5 rounded-md text-white/50 no-underline">
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H3z"/>
                <path fillRule="evenodd" d="M8 8a3 3 0 100-6 3 3 0 000 6z"/>
              </svg>
            </Link>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(v => !v)}
              className="md:hidden icon-btn p-2.5 rounded-md text-white/50 bg-transparent border-none cursor-pointer ml-1"
            >
              {mobileOpen ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* ── MOBILE SEARCH BAR ── */}
        <div
          className={`md:hidden overflow-hidden transition-all duration-300 ${mobileSearch ? 'max-h-20 py-2 px-5 border-t border-[rgba(255,69,0,0.1)]' : 'max-h-0'}`}
        >
          <div className="relative">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={handleChange}
              className="search-input w-full bg-white/[0.05] border border-white/[0.08] focus:border-[rgba(255,69,0,0.5)] rounded-md pl-9 pr-4 py-2.5 text-white text-[13px] transition-all"
            />
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
          </div>
        </div>

        {/* ── MOBILE MENU ── */}
        <div className={`mobile-menu md:hidden border-t border-[rgba(255,69,0,0.1)] ${mobileOpen ? 'open' : ''}`}>
          <div className="px-5 py-4 flex flex-col gap-1">
            {[
              { label: 'Home', href: '/' },
              { label: 'Men', href: '/?category=men' },
              { label: 'Women', href: '/?category=women' },
              { label: 'Accessories', href: '/?category=accessories' },
            ].map(({ label, href }) => (
              <Link
                key={label}
                href={href}
                onClick={() => setMobileOpen(false)}
                className="text-white/50 hover:text-white hover:bg-[rgba(255,69,0,0.06)] text-[12px] font-semibold tracking-[1.5px] uppercase px-3 py-3 rounded-md transition-all no-underline border-b border-white/[0.04] last:border-0"
              >
                {label}
              </Link>
            ))}
            <Link
              href="/sale"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 text-[#ff4500] text-[12px] font-semibold tracking-[1.5px] uppercase px-3 py-3 rounded-md hover:bg-[rgba(255,69,0,0.06)] transition-all no-underline"
            >
              <span className="live-dot w-1.5 h-1.5 rounded-full bg-[#ff4500]" />
              Sale
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileOpen(false)}
              className="mt-2 bg-[#ff4500] hover:bg-[#e03d00] text-white text-[12px] font-bold tracking-[1.5px] uppercase px-4 py-3 rounded-sm text-center no-underline transition-colors"
            >
              Shop Now
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;