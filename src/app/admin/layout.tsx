"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRouter } from 'next/navigation';
import  { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';


const Layout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
    const [showLogout, setShowLogout] = useState(false);
    const logouts = async () => {
      try {
        const res = await fetch('/api/auth/logout', {
          method: 'GET',
          credentials: 'include',
        });
  
        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Logout failed');
        }
  
        toast.success('Logged out successfully');
        router.push('/login');
      } catch (err: any) {
        toast.error(err.message || 'Logout failed');
      }
    };
  

  return (
    <div className="flex min-h-screen">
   
       {/* <header className="mb-6 border-b pb-2 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Welcome</h1>
          <div
            className="relative inline-block"
            onMouseEnter={() => setShowLogout(true)}
            onMouseLeave={() => setShowLogout(false)}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              fill="currentColor"
              className="bi bi-person-circle"
              viewBox="0 0 16 16"
            >
              <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
              <path
                fillRule="evenodd"
                d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"
              />
            </svg>
            {showLogout && (
              <div className="absolute left-1/2 transform -translate-x-1/2 top-full mt-0 bg-white rounded-lg shadow-lg w-25">
                <ul className="text-gray-700 font-medium">
                  <li>
                    <button
                      onClick={logouts}
                      className="w-25 text-left px-4 py-2 mt-0 hover:bg-gray-100 rounded-tl-lg rounded-tr-lg font-bold"
                    >
                      Log Out
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </header> */}
      <aside className="fixed top-0 left-0 z-40 h-full bg-black text-white w-20 sm:w-26 md:w-24 lg:w-44">
        <div className="flex flex-col p-4 space-y-2">
          <Link
            href="/admin/dashboard"
            className={`hover:bg-gray-700 p-2 rounded ${pathname === "/admin/dashboard" ? "bg-gray-700" : ""}`}
          >
            Dashboard
          </Link>
          <Link
            href="/admin/usermanagment"
            className={`hover:bg-gray-700 p-2 rounded ${pathname === "/admin/usermanagment" ? "bg-gray-700" : ""}`}
          >
            User Management
          </Link>
          <Link
            href="/admin/product"
            className={`hover:bg-gray-700 p-2 rounded ${pathname === "/admin/product" ? "bg-gray-700" : ""}`}
          >
            Products
          </Link>
           <Link
            href="/admin/order"
            className={`hover:bg-gray-700 p-2 rounded ${pathname === "/admin/order" ? "bg-gray-700" : ""}`}
          >
            Order Managment
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 overflow-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;
