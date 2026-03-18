'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { FaSearch, FaShoppingCart } from 'react-icons/fa';
import { useRouter } from 'next/navigation';
import { useCart } from '../context/cartcontext'; // ✅ Import your Cart context

const Navbar: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [userId, setUserId] = useState<string | null>(null); // ✅ Store user ID
  const [searchTerm, setSearchTerm] = useState('');
  const { cartItems, fetchCart } = useCart(); // ✅ Access cart context
  const router = useRouter();

  // ✅ Check auth status and set user ID
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/auth/checkToken');
        const data = await res.json();

        if (data?.isLoggedIn) {
          setIsLoggedIn(true);
          setUserId(data.userId); // Make sure your /checkToken API returns `userId`
        } else {
          setIsLoggedIn(false);
        }
      } catch (error: any) {
        console.error('Auth error:', error.message);
      }
    };

    fetchData();
  }, []);

  // ✅ Load cart once userId is available
  useEffect(() => {
    if (userId) {
      fetchCart();
    }
  }, [userId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchTerm(value);
    router.push(value.trim() ? `/?search=${encodeURIComponent(value.trim())}` : '/');
  };

  // ✅ Calculate total quantity
  const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

return (
  <nav
    className="
    sticky top-0 z-50
    w-full
    bg-white/70 dark:bg-gray-900/70
    backdrop-blur-xl
    border-b border-gray-200/50 dark:border-gray-700/50
    transition-all duration-300
  "
  >
    <div className="max-w-7xl mx-auto px-12 py-4 flex items-center justify-between">

      {/* ================= LEFT SECTION ================= */}
      <div className="flex items-center gap-10">

        {/* Logo */}
        <Link
          href="/"
          className="text-xl font-bold tracking-tight text-gray-900 dark:text-white"
        >
          Wear X.
        </Link>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600 dark:text-gray-300">

          {/* Home */}
          <Link href="/" className="relative group transition duration-300">
            Home
            <span className="absolute left-0 -bottom-1 w-0 h-[2px] bg-gray-900 dark:bg-white transition-all duration-300 group-hover:w-full"></span>
          </Link>

          {/* Category Dropdown */}
          <div className="relative group cursor-pointer">
            <span className="relative group">
              Category
              <span className="absolute left-0 -bottom-1 w-0 h-[2px] bg-gray-900 dark:bg-white transition-all duration-300 group-hover:w-full"></span>
            </span>

            <div
              className="
              absolute left-0 top-full mt-4
              bg-white/90 dark:bg-gray-800/90
              backdrop-blur-lg
              shadow-xl
              border border-gray-200 dark:border-gray-700
              rounded-2xl
              min-w-[180px]
              opacity-0 invisible
              group-hover:opacity-100 group-hover:visible
              transition-all duration-200
              p-2
            "
            >
              <Link
                href={{ pathname: "/", query: { category: "men" } }}
                className="block px-4 py-2 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                Men
              </Link>

              <Link
                href={{ pathname: "/", query: { category: "women" } }}
                className="block px-4 py-2 rounded-lg text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                Women
              </Link>
            </div>
          </div>

        </div>
      </div>

      {/* ================= SEARCH ================= */}
      <div className="flex-1 max-w-md mx-8 relative hidden md:block">
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={handleChange}
          className="
            w-full pl-12 pr-4 py-3
            rounded-2xl
            bg-gray-100/70 dark:bg-gray-800/70
            border border-gray-200 dark:border-gray-700
            focus:ring-2 focus:ring-gray-400
            focus:bg-white dark:focus:bg-gray-800
            transition-all duration-300
            outline-none
            text-sm
          "
        />
        <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
      </div>

      {/* ================= RIGHT SECTION ================= */}
      <div className="flex items-center gap-5">

        {/* Cart */}
        <Link
          href="/cart"
          className="relative p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition duration-300"
        >
          <FaShoppingCart size={20} className="text-gray-700 dark:text-gray-200" />

          {totalItems > 0 && (
            <span
              className="
              absolute -top-1 -right-1
              bg-gray-900 dark:bg-white
              text-white dark:text-black
              text-[10px]
              w-5 h-5
              flex items-center justify-center
              rounded-full
              font-semibold
              shadow-md
              "
            >
              {totalItems}
            </span>
          )}
        </Link>

        {/* Login / Logout */}
        {isLoggedIn ? (
          <Link
            href="/logout"
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition duration-300"
          >
            <svg
              width="22"
              height="22"
              fill="currentColor"
              viewBox="0 0 16 16"
              className="text-gray-700 dark:text-gray-200"
            >
              <path d="M10.5 3a.5.5 0 0 0 0 1h2.793L9.146 8.146a.5.5 0 0 0 .708.708L14 4.707V7.5a.5.5 0 0 0 1 0v-4A.5.5 0 0 0 14.5 3h-4z" />
              <path d="M4.5 3A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13h6a1.5 1.5 0 0 0 1.5-1.5V10a.5.5 0 0 0-1 0v1.5a.5.5 0 0 1-.5.5h-6a.5.5 0 0 1-.5-.5v-7a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 .5.5V6a.5.5 0 0 0 1 0V4.5A1.5 1.5 0 0 0 10.5 3h-6z" />
            </svg>
          </Link>
        ) : (
          <Link
            href="/login"
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition duration-300"
          >
            <svg
              width="22"
              height="22"
              fill="currentColor"
              viewBox="0 0 16 16"
              className="text-gray-700 dark:text-gray-200"
            >
              <path d="M3.5 3A1.5 1.5 0 0 0 2 4.5v7A1.5 1.5 0 0 0 3.5 13h6a1.5 1.5 0 0 0 1.5-1.5V10a.5.5 0 0 0-1 0v1.5a.5.5 0 0 1-.5.5h-6a.5.5 0 0 1-.5-.5v-7a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 .5.5V6a.5.5 0 0 0 1 0V4.5A1.5 1.5 0 0 0 9.5 3h-6z" />
              <path d="M13.354 7.646a.5.5 0 0 0-.708.708L14.293 10H9.5a.5.5 0 0 0 0 1h4.793l-1.647 1.646a.5.5 0 0 0 .708.708l2.5-2.5a.5.5 0 0 0 0-.708l-2.5-2.5z" />
            </svg>
          </Link>
        )}

        {/* Profile */}
        <Link
          href="/user"
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition duration-300"
        >
          <svg
            width="22"
            height="22"
            fill="currentColor"
            viewBox="0 0 16 16"
            className="text-gray-700 dark:text-gray-200"
          >
            <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H3z" />
            <path fillRule="evenodd" d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
          </svg>
        </Link>

      </div>
    </div>
  </nav>
);
};

export default Navbar;
