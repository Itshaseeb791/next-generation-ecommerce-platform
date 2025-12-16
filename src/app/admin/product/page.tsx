"use client";

import React, { useEffect, useState } from "react";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { useRouter } from 'next/navigation';

interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  isActive: boolean;
}

export default function ProductManagementPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showLogout, setShowLogout] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const router = useRouter();
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 5;

  /* ---------------- Fetch Products ---------------- */
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/product?page=${page}&limit=${limit}`);
      if (!res.ok) throw new Error("Failed to fetch products");

      const data = await res.json();
      setProducts(data.products || []);
      setTotalPages(data.totalPages || 1);
    } catch {
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [page]);

  /* ---------------- Delete Product ---------------- */
  const deleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      const res = await fetch(`/api/admin/product/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");

      toast.success("Product deleted");
      fetchProducts();
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  /* ---------------- Logout ---------------- */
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
    <div className="flex min-h-screen bg-gray-50">
      <main className="flex-1 p-6 sm:ml-[104px] md:ml-24 lg:ml-44">

        {/* 🔵 Header */}
        <header className="mb-6 border-b pb-2 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Welcome</h1>
          <div
            className="relative inline-block"
            onMouseEnter={() => setShowLogout(true)}
            onMouseLeave={() => setShowLogout(false)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="currentColor" className="bi bi-person-circle" viewBox="0 0 16 16">
              <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
              <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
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
        </header>

        {/* 🔹 Product Card */}
        <div className="overflow-x-auto shadow-md rounded-lg mb-6 bg-blue-600">

          {/* Card Header */}
          <div className="flex justify-between items-center px-4 py-2">
            <h2 className="text-xl font-bold text-white">Product Management</h2>
            <Link
              href="/admin/product/addproduct/addp"
              className="bg-white text-blue-600 font-bold px-3 py-1 rounded-lg hover:bg-gray-100 transition"
            >
              Add Product
            </Link>
          </div>

          {/* Table */}
          {loading ? (
            <p className="p-4 text-white">Loading products...</p>
          ) : (
            <table className="min-w-full bg-white border border-gray-200">
              <thead className="bg-gray-100 text-gray-700">
                <tr>
                  <th className="border p-3 text-left">ID</th>
                  <th className="border p-3 text-left">Name</th>
                  <th className="border p-3 text-left">Category</th>
                  <th className="border p-3 text-left">Price</th>
                  <th className="border p-3 text-left">Stock</th>
                  <th className="border p-3 text-left">Status</th>
                  <th className="border p-3 text-left">Action</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50">
                    <td className="border p-3 text-gray-400 text-xs italic">{p._id}</td>
                    <td className="border p-3">{p.name}</td>
                    <td className="border p-3 capitalize">{p.category}</td>
                    <td className="border p-3">${p.price}</td>
                    <td className="border p-3">{p.stock}</td>
                    <td className="border p-3">
                      <span
                        className={`px-2 py-1 rounded text-xs font-semibold ${p.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                      >
                        {p.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="border p-3">
                      <div className="flex gap-3">
                        <button
                          onClick={() => setEditingId(p._id)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          ✏️
                        </button>
                        <button
                          onClick={() => deleteProduct(p._id)}
                          className="text-red-600 hover:text-red-800"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <button
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className={`px-4 py-2 rounded-lg font-medium ${page <= 1 ? "bg-indigo-200 cursor-not-allowed" : "bg-indigo-500 hover:bg-indigo-600 text-white"}`}
          >
            &lt;
          </button>
          <span className="font-semibold">Page {page} of {totalPages}</span>
          <button
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className={`px-4 py-2 rounded-lg font-medium ${page >= totalPages ? "bg-indigo-200 cursor-not-allowed" : "bg-indigo-500 hover:bg-indigo-600 text-white"}`}
          >
            &gt;
          </button>
        </div>

        {/* Create Popup */}
        <Popup open={showCreate} onClose={() => setShowCreate(false)} modal>
          <div className="bg-white p-6 rounded-lg shadow-lg w-[400px]">
            <h3 className="text-xl font-semibold mb-4">Create Product</h3>
            <p className="text-gray-500 text-sm">Product create form goes here</p>
            <button onClick={() => setShowCreate(false)} className="mt-4 bg-gray-200 px-4 py-2 rounded">Close</button>
          </div>
        </Popup>

        {/* Edit Popup */}
        <Popup open={!!editingId} onClose={() => setEditingId(null)} modal>
          <div className="bg-white p-6 rounded-lg shadow-lg w-[400px]">
            <h3 className="text-xl font-semibold mb-4">Edit Product</h3>
            <p className="text-gray-500 text-sm">Editing product ID: {editingId}</p>
            <button onClick={() => setEditingId(null)} className="mt-4 bg-gray-200 px-4 py-2 rounded">Close</button>
          </div>
        </Popup>

      </main>
    </div>
  );
}
