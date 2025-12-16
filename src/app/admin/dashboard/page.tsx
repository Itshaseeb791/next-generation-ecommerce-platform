"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface Stats {
  totalUsers: number;
  totalProducts: number;
  activeProducts: number;
  inactiveProducts: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
}

export default function DashboardPage() {
  const pathname = usePathname();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch("/api/admin/dashboard/stats");
        const data = await res.json();
        if (data.success) setStats(data.stats);
        else console.error("Failed to fetch stats:", data.message);
      } catch (err) {
        console.error("Error fetching stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <p className="p-6">Loading dashboard...</p>;
  if (!stats) return <p className="p-6 text-red-500">Failed to load stats.</p>;

  // Charts
  const revenueData = {
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    datasets: [
      {
        label: "Revenue",
        data: [5000, 8000, 4000, 10000, 7000, stats.totalRevenue],
        borderColor: "rgba(59, 130, 246, 1)",
        backgroundColor: "rgba(59, 130, 246, 0.2)",
        tension: 0.4,
      },
    ],
  };

  const productStatusData = {
    labels: ["Active", "Inactive"],
    datasets: [
      {
        label: "Products",
        data: [stats.activeProducts, stats.inactiveProducts],
        backgroundColor: ["rgba(34,197,94,0.7)", "rgba(239,68,68,0.7)"],
      },
    ],
  };

  const orderStatusData = {
    labels: ["Pending", "Completed"],
    datasets: [
      {
        label: "Orders",
        data: [stats.pendingOrders, stats.completedOrders],
        backgroundColor: ["rgba(250,204,21,0.7)", "rgba(59,130,246,0.7)"],
      },
    ],
  };

  // Navigation Cards
  const navCards = [
    { title: "User Management", desc: "Manage users, status & roles", icon: "👤", href: "/admin/usermanagment" },
    { title: "Products", desc: "Add, update & manage products", icon: "📦", href: "/admin/product" },
    { title: "Orders", desc: "View & update order status", icon: "🛒", href: "/admin/order" },
    { title: "Coupons", desc: "Manage discount coupons", icon: "🏷️", href: "/admin/coupon" },
    { title: "Promotions", desc: "Control promotional campaigns", icon: "📢", href: "/admin/promotion" },
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        <span className="text-sm text-gray-500">{pathname}</span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg border flex items-center justify-between transition">
          <div>
            <h2 className="text-lg font-semibold text-gray-700">Users</h2>
            <p className="text-2xl font-bold mt-2">{stats.totalUsers}</p>
          </div>
          <div className="text-4xl">👤</div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg border flex items-center justify-between transition">
          <div>
            <h2 className="text-lg font-semibold text-gray-700">Products</h2>
            <p className="text-xl font-bold mt-2">{stats.totalProducts}</p>
            <p className="text-sm text-gray-500">
              Active: {stats.activeProducts} | Inactive: {stats.inactiveProducts}
            </p>
          </div>
          <div className="text-4xl">📦</div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg border flex items-center justify-between transition">
          <div>
            <h2 className="text-lg font-semibold text-gray-700">Orders</h2>
            <p className="text-xl font-bold mt-2">{stats.totalOrders}</p>
            <p className="text-sm text-gray-500">
              Pending: {stats.pendingOrders} | Completed: {stats.completedOrders}
            </p>
          </div>
          <div className="text-4xl">🛒</div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow hover:shadow-lg border flex items-center justify-between transition">
          <div>
            <h2 className="text-lg font-semibold text-gray-700">Revenue</h2>
            <p className="text-2xl font-bold mt-2">${stats.totalRevenue.toLocaleString()}</p>
          </div>
          <div className="text-4xl">💰</div>
        </div>
      </div>

      {/* Navigation / Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-gray-700 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {navCards.map((card, idx) => (
            <Link
              href={card.href}
              key={idx}
              className="bg-white p-6 rounded-lg shadow hover:shadow-lg border transition flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-700">{card.title}</h3>
                <span className="text-3xl">{card.icon}</span>
              </div>
              <p className="text-sm text-gray-500 mt-2">{card.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow border h-72">
          <h3 className="font-semibold text-gray-700 mb-4">Revenue Trend</h3>
          <Line data={revenueData} />
        </div>

        <div className="bg-white p-6 rounded-lg shadow border h-72">
          <h3 className="font-semibold text-gray-700 mb-4">Product Status</h3>
          <Bar data={productStatusData} />
        </div>

        <div className="bg-white p-6 rounded-lg shadow border h-72">
          <h3 className="font-semibold text-gray-700 mb-4">Order Status</h3>
          <Doughnut data={orderStatusData} />
        </div>
      </div>
    </div>
  );
}
