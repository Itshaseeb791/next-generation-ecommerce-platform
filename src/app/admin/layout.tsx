"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  const logouts = async () => {
    try {
      const res = await fetch("/api/auth/logout", {
        method: "GET",
        credentials: "include",
      });

      if (!res.ok) throw new Error("Logout failed");

      toast.success("Logged out successfully");
      router.push("/login");
    } catch (err: any) {
      toast.error(err.message || "Logout failed");
    }
  };

  const navItem = (href: string, label: string) => (
    <Link
      href={href}
      className={`
        flex items-center gap-3 px-3 py-2 rounded-md text-sm
        transition-all duration-200
        ${
          pathname === href
            ? "bg-gray-700 text-white"
            : "text-gray-300 hover:bg-gray-700"
        }
      `}
    >
      <span
        className={`
          transition-opacity duration-200
          ${collapsed ? "opacity-0 w-0 overflow-hidden" : "opacity-100"}
        `}
      >
        {label}
      </span>
    </Link>
  );

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 z-40 h-full bg-black text-white
          transition-all duration-300 ease-in-out
          ${collapsed ? "w-16" : "w-56"}
        `}
      >
        {/* Toggle Button */}
       <button
  onClick={() => setCollapsed(!collapsed)}
  className="absolute -right-4 top-1/2 transform -translate-y-1/2
    bg-blue-600 hover:bg-blue-700 text-white
    w-10 h-10 rounded-full flex items-center justify-center
    shadow-lg transition-all duration-300"
>
  <span
    className={`text-xl font-bold transition-transform duration-300 ${
      collapsed ? "rotate-180" : ""
    }`}
  >
    ‹
  </span>
</button>

        {/* Logo */}
        <div className="px-4 py-5 text-lg font-bold border-b border-gray-700">
          {collapsed ? "A" : "Admin"}
        </div>

        {/* Navigation */}
        <nav className="flex flex-col gap-2 p-3">
          {navItem("/admin/dashboard", "Dashboard")}
          {navItem("/admin/usermanagment", "User Management")}
          {navItem("/admin/product", "Products")}
          {navItem("/admin/order", "Orders")}
          {navItem("/admin/coupon", "Coupons")}
          {navItem("/admin/promotion", "Promotions")}
        </nav>

        {/* Logout */}
        <div className="absolute bottom-4 w-full px-3">
          <button
            onClick={logouts}
            className="w-full bg-red-600 hover:bg-red-700
            text-white text-sm py-2 rounded-md transition"
          >
            {collapsed ? "⎋" : "Logout"}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`
          flex-1 p-6
          transition-all duration-300 ease-in-out
          ${collapsed ? "ml-16" : "ml-56"}
        `}
      >
        {children}
        <ToastContainer />
      </main>
    </div>
  );
};

export default AdminLayout;
