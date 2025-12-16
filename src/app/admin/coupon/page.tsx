"use client";
import React, { useEffect, useState } from "react";
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from "next/navigation";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";

export type DiscountType = "percentage" | "flat";

export interface Coupon {
  _id?: string;
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minPurchase?: number;
  maxDiscount?: number;
  validFrom: string;
  validTill: string;
  usageLimit?: number | null;
  usageLimitPerUser?: number;
  usageCount?: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  //  appliesTo: "all" | "categories" | "products";
  // selectedCategories: string[];
  // selectedProducts: string[];
}

export default function AdminCouponPage() {
  const router = useRouter();

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [errors, setErrors] = useState<Partial<Record<keyof Coupon, string>>>({});
   const [submitMessage, setSubmitMessage] = useState("");

  const [page, setPage] = useState(1);
  const limit = 10;
  const [totalPages, setTotalPages] = useState(1);

  const [showLogout, setShowLogout] = useState(false);

  // Create form state
  const [createForm, setCreateForm] = useState<Coupon>({
    code: "",
    discountType: "percentage",
    discountValue: 0,
    minPurchase: 0,
    maxDiscount: 0,
    validFrom: "",
    validTill: "",
    usageLimit: null,
    usageLimitPerUser: 1,
    isActive: true,
    //  appliesTo: "all",
    // selectedCategories: [],
    // selectedProducts: [],
  });
  const [createOpen, setCreateOpen] = useState(false);
  const [createMessage, setCreateMessage] = useState("");

  // Edit form state
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [editForm, setEditForm] = useState<Coupon | null>(null);
  const [editMessage, setEditMessage] = useState("");
    const [categories, setCategories] = useState<{ _id: string; name: string }[]>([]);
  const [products, setProducts] = useState<{ _id: string; name: string }[]>([]);

  // --- Helpers ---
  const isoToDateInput = (iso?: string) => {
    if (!iso) return "";
    try {
      return new Date(iso).toISOString().slice(0, 10);
    } catch {
      return iso.slice(0, 10);
    }
  };
    const handleMultiSelectChange = (name: "selectedCategories" | "selectedProducts", values: string[]) => {
    setCreateForm((prev) => ({
      ...prev,
      [name]: values,
    }));
  };
    const validateField = (name: string, value: any) => {
    let error = "";

    switch (name) {
      case "code":
        if (!value.trim()) error = "Coupon code is required.";
        break;

      case "discountType":
        if (!["percentage", "flat"].includes(value))
          error = "Invalid discount type.";
        break;

      case "discountValue":
        if (value === "" || Number(value) <= 0)
          error = "Discount value must be greater than 0.";
        break;

      case "minPurchase":
        if (value !== "" && Number(value) < 0)
          error = "Minimum purchase cannot be negative.";
        break;

      case "maxDiscount":
        if (value !== "" && Number(value) <= 0)
          error = "Max discount must be greater than 0.";
        break;

      case "validFrom":
        if (!value) error = "Valid From date is required.";
        else if (isNaN(new Date(value).getTime())) error = "Invalid date.";
        else if (createForm.validTill && new Date(value) >= new Date(createForm.validTill))
          error = "Valid From must be before Valid Till.";
        break;

      case "validTill":
        if (!value) error = "Valid Till date is required.";
        else if (isNaN(new Date(value).getTime())) error = "Invalid date.";
        else if (createForm.validFrom && new Date(value) <= new Date(createForm.validFrom))
          error = "Valid Till must be after Valid From.";
        break;

      case "usageLimit":
        if (value !== "" && Number(value) <= 0)
          error = "Usage limit must be greater than 0 or left empty.";
        break;

      case "usageLimitPerUser":
        if (value === "" || Number(value) <= 0)
          error = "Usage limit per user must be greater than 0.";
        break;

      default:
        break;
    }

    return error;
  };


  // Generic handler for create form
const handleCreateChange = (
  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
) => {
  const target = e.target as HTMLInputElement | HTMLSelectElement;
  const { name, value, type } = target;

  let val: any = value;

  if (type === "checkbox") {
    // Narrow type to HTMLInputElement to safely access checked
    val = (e.target as HTMLInputElement).checked;
  } else if (type === "number") {
    val = value === "" ? "" : Number(value);
  }

  setCreateForm((prev) => ({ ...prev, [name]: val }));

  const error = validateField(name, val);
  setErrors((prev) => ({ ...prev, [name]: error }));

  // Re-validate related dates to keep errors in sync
  if ((name === "validFrom" && createForm.validTill) || (name === "validTill" && createForm.validFrom)) {
    const otherField = name === "validFrom" ? "validTill" : "validFrom";
    const otherValue = createForm[otherField];
    const otherError = validateField(otherField, otherValue);
    setErrors((prev) => ({ ...prev, [otherField]: otherError }));
  }
};


  // --- API ops ---
  const fetchCoupons = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/coupan?page=${page}&limit=${limit}`, {
        method: "GET",
        credentials: "include",
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Failed to fetch coupons");
      }
      const data = await res.json();
      // Accept either { coupons, totalPages } or a plain array
      if (Array.isArray(data)) {
        setCoupons(data);
        setTotalPages(1);
      } else {
        setCoupons(data.coupons ?? data.items ?? []);
        setTotalPages(data.totalPages ?? 1);
      }
    } catch (err: any) {
      setError(err.message || "Failed to fetch coupons");
    } finally {
      setLoading(false);
    }
  };

 
  useEffect(() => {
    fetchCoupons();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);
const handleCreateSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
      if (hasErrors) {
    setCreateMessage("Please fix validation errors before submitting.");
    return;
  }
    // Validation
//     if (!createForm.code.trim()) {
//       throw new Error("Coupon code is required");
//     }
//     if (createForm.code.length < 3) {
//       throw new Error("Coupon code must be at least 3 characters long");
//     }

//     if (!createForm.discountValue || createForm.discountValue <= 0) {
//       throw new Error("Discount value must be greater than 0");
//     }

//     if (createForm.discountType === "percentage" && createForm.discountValue > 100) {
//       throw new Error("Percentage discount cannot exceed 100%");
//     }

//     if (!createForm.validFrom || !createForm.validTill) {
//       throw new Error("Both start and end dates are required");
//     }

//     if (new Date(createForm.validTill) < new Date(createForm.validFrom)) {
//       throw new Error("End date cannot be earlier than start date");
//     }

//     if (createForm.minPurchase && createForm.minPurchase < 0) {
//       throw new Error("Minimum purchase cannot be negative");
//     }

//     if (createForm.maxDiscount && createForm.maxDiscount < 0) {
//       throw new Error("Maximum discount cannot be negative");
//     }

//     if (createForm.usageLimit != null && createForm.usageLimit <= 0) {
//   throw new Error("Usage limit must be greater than 0 or left empty for unlimited");
// }


//    if ((createForm.usageLimitPerUser ?? 1) < 1) {
//   throw new Error("Usage per user must be at least 1");
// }
    // if (createForm.appliesTo === "categories" && createForm.selectedCategories.length === 0) {
    //   throw new Error("Please select at least one category");
    // }

    // if (createForm.appliesTo === "products" && createForm.selectedProducts.length === 0) {
    //   throw new Error("Please select at least one product");
    // }
console.log(createForm)
    // Send request
    const res = await fetch("/api/admin/coupan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(createForm),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data?.message || data?.error || "Failed to create coupon");

    toast.success("Coupon created successfully");
    setCreateOpen(false);
    

    // Reset form
    setCreateForm({
      code: "",
      discountType: "percentage",
      discountValue: 0,
      minPurchase: 0,
      maxDiscount: 0,
      validFrom: "",
      validTill: "",
      usageLimit: null,
      usageLimitPerUser: 1,
      isActive: true,
      // appliesTo: "all",
      // selectedCategories: [],
      // selectedProducts: []
    });

    await fetchCoupons();
  } catch (err: any) {
    setCreateMessage(err.message || "Create failed");
      setTimeout(() => setCreateMessage(""), 3000);
    toast.error(err.message || "Create failed");
  }
};


  const openEdit = (c: Coupon) => {
    setEditing(c);
    // copy into editForm and normalize dates
    setEditForm({
      ...c,
      validFrom: isoToDateInput(c.validFrom),
      validTill: isoToDateInput(c.validTill),
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editForm) return;
    try {
      const body = {
        ...editForm,
      };
      const res = await fetch(`/api/admin/coupons/${editing._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || data?.error || "Failed to update coupon");
      toast.success("Coupon updated");
      setEditing(null);
      setEditForm(null);
      await fetchCoupons();
    } catch (err: any) {
      setEditMessage(err.message || "Update failed");
      toast.error(err.message || "Update failed");
    }
  };

  const handleDelete = async (id?: string) => {
    if (!id) return;
    if (!confirm("Delete this coupon?")) return;
    try {
      const res = await fetch(`/api/admin/coupan/${id}`, { method: "DELETE" });
      const data = await res.json();
     if(res.ok){
      toast.success("Coupon deleted");
 setCoupons((p) => p.filter((c) => c._id !== id));
 } else {
  throw new Error(data?.message || data?.error || "Failed to delete coupon");
  toast.error(" Failed to delete coupon");
     };
     
    } catch (err: any) {
      toast.error(err.message || "Delete failed");
    }
  };

  const toggleActive = async (c: Coupon) => {
    if (!c._id) return;
 try {
    const res = await fetch(`/api/admin/coupan/${c._id}`, {
      method: "PATCH", // use PATCH to match your API
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: !c.isActive }), // send 'status' boolean as API expects
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.message || data?.error || "Status update failed");
    }

    toast.success("Status updated successfully");

    setCoupons((prevCoupons) =>
      prevCoupons.map((x) => (x._id === c._id ? { ...x, isActive: !x.isActive } : x))
    );
  } catch (err: any) {
    toast.error(err.message || "Status update failed");
  }
};
    const hasErrors = Object.values(errors).some((msg) => msg && msg.length > 0);

  // --- Render ---
  return (
    <div className="flex min-h-screen bg-gray-50">
      <main className="flex-1 p-6 ml-20 sm:ml-[104px] md:ml-24 lg:ml-44">
        <header className="mb-6 border-b pb-2 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Coupon Management</h1>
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
              <div className="absolute left-1/2 transform -translate-x-1/2 top-full mt-0 bg-white rounded-lg shadow-lg w-40">
                <ul className="text-gray-700 font-medium">
                  <li>
                    <button
                      onClick={async () => {
                        try {
                          const res = await fetch("/api/auth/logout", { method: "GET", credentials: "include" });
                          if (!res.ok) {
                            const err = await res.json();
                            throw new Error(err.message || "Logout failed");
                          }
                          toast.success("Logged out");
                          router.push("/login");
                        } catch (err: any) {
                          toast.error(err.message || "Logout failed");
                        }
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-gray-100 rounded-tl-lg rounded-tr-lg font-bold"
                    >
                      Log Out
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </header>

        <div className="overflow-x-auto shadow-md rounded-lg mb-6 bg-blue-600">
          <div className="flex justify-between items-center px-4 py-2">
            <h2 className="text-xl font-bold text-white">Coupons</h2>
            <button className="bg-white text-blue-600 font-bold px-3 py-1 rounded-lg hover:bg-gray-100" onClick={() => setCreateOpen(true)}>
              Create
            </button>
          </div>

          <div className="bg-white p-4">
            {loading ? (
              <p className="text-gray-600">Loading coupons...</p>
            ) : error ? (
              <p className="text-red-500">{error}</p>
            ) : (
              <table className="min-w-full bg-white border border-gray-200">
                <thead className="bg-gray-100 text-gray-700">
                  <tr>
                    <th className="border p-2 text-left">Code</th>
                    <th className="border p-2 text-left">Type</th>
                    <th className="border p-2 text-left">Value</th>
                    <th className="border p-2 text-left">Min Purchase</th>
                    <th className="border p-2 text-left">Max Discount</th>
                    <th className="border p-2 text-left">Valid From</th>
                    <th className="border p-2 text-left">Valid Till</th>
                    <th className="border p-2 text-left">Usage</th>
                    <th className="border p-2 text-left">Status</th>
                    <th className="border p-2 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((c) => (
                    <tr key={c._id} className="hover:bg-gray-50">
                      <td className="border p-2">{c.code}</td>
                      <td className="border p-2 capitalize">{c.discountType}</td>
                      <td className="border p-2">{c.discountValue}</td>
                      <td className="border p-2">{c.minPurchase ?? "-"}</td>
                      <td className="border p-2">{c.maxDiscount ?? "-"}</td>
                      <td className="border p-2">{c.validFrom ? isoToDateInput(c.validFrom) : "-"}</td>
                      <td className="border p-2">{c.validTill ? isoToDateInput(c.validTill) : "-"}</td>
                      <td className="border p-2">{(c.usageCount ?? 0)} / {(c.usageLimit ?? "∞")}</td>
                      <td className="border p-2">
                        <div className="flex items-center gap-2">
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" checked={c.isActive} onChange={() => toggleActive(c)} />
                            <div className="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-green-600 transition-all duration-300" />
                            <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5" />
                          </label>
                          <span className="ml-2 text-sm text-gray-700">{c.isActive ? "Active" : "Inactive"}</span>
                        </div>
                      </td>
                      <td className="border p-2">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(c)} className="text-blue-600 hover:text-blue-800">
                            Edit
                          </button>
                          <button onClick={() => handleDelete(c._id)} className="text-red-600 hover:text-red-800">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {coupons.length === 0 && (
                    <tr>
                      <td className="p-4 text-center" colSpan={10}>
                        No coupons found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>

          {/* Pagination (simple) */}
          <div className="flex justify-center gap-2 mt-3 p-2">
            <button disabled={page <= 1} onClick={() => setPage(1)} className="px-3 py-1 rounded bg-indigo-200 disabled:opacity-50">
              &lt;&lt;
            </button>
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 rounded bg-indigo-200 disabled:opacity-50">
              &lt;
            </button>
            <span className="px-3 py-1 rounded bg-indigo-100">Page {page} / {totalPages}</span>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1 rounded bg-indigo-200 disabled:opacity-50">
              &gt;
            </button>
            <button disabled={page >= totalPages} onClick={() => setPage(totalPages)} className="px-3 py-1 rounded bg-indigo-200 disabled:opacity-50">
              &gt;&gt;
            </button>
          </div>
        </div>
      </main>

      {/* Create Popup */}
      <Popup open={createOpen} onClose={() => setCreateOpen(false)} modal>
        <div className="bg-white rounded-lg p-6 shadow-lg max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Create Coupon</h2>
            <button onClick={() => setCreateOpen(false)} className="text-red-600">✕</button>
          </div>
    <form onSubmit={handleCreateSubmit} className="space-y-3">
  {/* Coupon Code */}
  <input
    name="code"
    value={createForm.code}
    onChange={handleCreateChange}
    placeholder="Code"
    className="w-full p-2 border rounded"
    required
  />
{errors.code && <p className="text-red-500 text-sm">{errors.code}</p>}
  {/* Discount Type */}
  <select
    name="discountType"
    value={createForm.discountType}
    onChange={handleCreateChange}
    className="w-full p-2 border rounded"
  >
    <option value="percentage">Percentage</option>
    <option value="flat">Flat</option>
  </select>
  {errors.discountType && <p className="text-red-500 text-sm">{errors.discountType} </p>}
  
  {/* Discount Value */}
  <div>
    <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
      Discount Value {createForm.discountType === "percentage" ? "(%)" : "(Flat Amount)"}
    </label>
    <input
      name="discountValue"
      type="number"
      value={createForm.discountValue}
      onChange={handleCreateChange}
      placeholder="Discount Value"
      className="w-full p-2 border rounded"
      required
    />
    {errors.discountValue && <p className="text-red-500 text-sm">{errors.discountValue}</p>}
  </div>

  {/* Minimum Purchase */}
  <div>
    <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
      Minimum Purchase
    </label>
    <input
      name="minPurchase"
      type="number"
      value={createForm.minPurchase ?? ""}
      onChange={handleCreateChange}
      placeholder="Minimum Purchase (optional)"
      className="w-full p-2 border rounded"
    />
    {errors.minPurchase && <p className="text-red-500 text-sm">{errors.minPurchase}</p> }
  </div>

   
  {/* Max Discount */}
  <div>
    <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
      Max Discount
    </label>
    <input
      name="maxDiscount"
      type="number"
      value={createForm.maxDiscount ?? ""}
      onChange={handleCreateChange}
      placeholder="Max Discount (optional)"
      className="w-full p-2 border rounded"
    />
    {errors.maxDiscount && <p className="text-red-500 text-sm">{errors.maxDiscount}</p> }
  </div>

  {/* Validity Period */}
  <div>
    <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
      Validity Period
    </label>
    <div className="flex gap-2">
      <input
        name="validFrom"
        type="date"
        value={createForm.validFrom}
        onChange={handleCreateChange}
        className="w-1/2 p-2 border rounded"
        required
      />
      {errors.validFrom && <p className="text-red-500 text-sm">{errors.validFrom}</p> }
      <input
        name="validTill"
        type="date"
        value={createForm.validTill}
        onChange={handleCreateChange}
        className="w-1/2 p-2 border rounded"
        required
      />
      {errors.validTill && <p className="text-red-500 text-sm">{errors.validTill}</p> }

    </div>
    
  </div>

  {/* Usage Limit */}
  <div>
    <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
      Usage Limit
    </label>
    <input
      name="usageLimit"
      type="number"
      value={createForm.usageLimit ?? ""}
      onChange={handleCreateChange}
      placeholder="Leave empty for unlimited"
      className="w-full p-2 border rounded"
    />
    {errors.usageLimit && <p className="text-red-500 text-sm">{errors.usageLimit} </p> }
  </div>

  {/* Usage Per User */}
  <div>
    <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
      Usage Per User
    </label>
    <input
      name="usageLimitPerUser"
      type="number"
      value={createForm.usageLimitPerUser ?? 1}
      onChange={handleCreateChange}
      placeholder="Usage per user"
      className="w-full p-2 border rounded"
    />
    {errors.usageLimitPerUser && <p className="text-red-500 text-sm">{errors.usageLimitPerUser} </p> }
  </div>

  {/* Active Checkbox */}
  <label className="flex items-center gap-2">
    <input
      name="isActive"
      type="checkbox"
      checked={createForm.isActive}
      onChange={handleCreateChange as any}
      disabled
    />
    Active
  </label>

  {/* Error Message */}
  {createMessage && <p className="text-sm text-red-600">{createMessage}</p>}

  {/* Submit Button */}
     <button
        type="submit"
        disabled={hasErrors}
        className={`w-full py-2 rounded ${
          hasErrors ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 text-white"
        }`}
      >
        Create Coupon
      </button>
</form>

        </div>
      </Popup>

      {/* Edit Popup */}
      <Popup open={!!editing} onClose={() => { setEditing(null); setEditForm(null); }} modal>
        <div className="bg-white rounded-lg p-6 shadow-lg max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Edit Coupon</h2>
            <button onClick={() => { setEditing(null); setEditForm(null); }} className="text-red-600">✕</button>
          </div>

          {editForm && (
            <form onSubmit={handleEditSubmit} className="space-y-3">
           <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">Coupon Code</label>
        <input
          name="code"
          type="text"
          value={createForm.code}
          onChange={handleCreateChange}
          placeholder="Enter coupon code"
          className="w-full p-2 border rounded"
          required
        />
      </div>

      {/* Discount Type */}
      <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">Discount Type</label>
        <select
          name="discountType"
          value={createForm.discountType}
          onChange={handleCreateChange}
          className="w-full p-2 border rounded"
        >
          <option value="percentage">Percentage</option>
          <option value="fixed">Fixed Amount</option>
        </select>
      </div>

      {/* Discount Value */}
      <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">Discount Value</label>
        <input
          name="discountValue"
          type="number"
          value={createForm.discountValue}
          onChange={handleCreateChange}
          placeholder="Discount Value"
          className="w-full p-2 border rounded"
          required
        />
      </div>

      {/* Minimum Purchase */}
      <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">Minimum Purchase (optional)</label>
        <input
          name="minPurchase"
          type="number"
          value={createForm.minPurchase ?? ""}
          onChange={handleCreateChange}
          placeholder="Minimum Purchase"
          className="w-full p-2 border rounded"
        />
      </div>

      {/* Validity Dates */}
      <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">Validity Period</label>
        <div className="flex gap-2">
          <input
            name="validFrom"
            type="date"
            value={createForm.validFrom}
            onChange={handleCreateChange}
            className="w-1/2 p-2 border rounded"
            required
          />
          <input
            name="validTill"
            type="date"
            value={createForm.validTill}
            onChange={handleCreateChange}
            className="w-1/2 p-2 border rounded"
            required
          />
        </div>
      </div>

      {/* Usage Limits */}
      <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">Usage Limits</label>
        <input
          name="usageLimit"
          type="number"
          value={createForm.usageLimit ?? ""}
          onChange={handleCreateChange}
          placeholder="Total Usage Limit (leave empty for unlimited)"
          className="w-full p-2 border rounded mb-2"
        />
        <input
          name="usageLimitPerUser"
          type="number"
          value={createForm.usageLimitPerUser ?? 1}
          onChange={handleCreateChange}
          placeholder="Usage per user"
          className="w-full p-2 border rounded"
        />
      </div>

      {/* Applies To */}
      {/* <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">Applies To</label>
        <select
          name="appliesTo"
          value={createForm.appliesTo}
          onChange={handleCreateChange}
          className="w-full p-2 border rounded"
        >
          <option value="all">All Products</option>
          <option value="categories">Specific Categories</option>
          <option value="products">Specific Products</option>
        </select>
      </div>

      {/* Category Selection */}
      {/* {createForm.appliesTo === "categories" && (
        <div>
          <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">Select Categories</label>
          <select
            multiple
            value={createForm.selectedCategories}
            onChange={(e) =>
              handleMultiSelectChange(
                "selectedCategories",
                Array.from(e.target.selectedOptions, (opt) => opt.value)
              )
            }
            className="w-full p-2 border rounded"
          >
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Product Selection */}
      {/* {createForm.appliesTo === "products" && (
        <div>
          <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">Select Products</label>
          <select
            multiple
            value={createForm.selectedProducts}
            onChange={(e) =>
              handleMultiSelectChange(
                "selectedProducts",
                Array.from(e.target.selectedOptions, (opt) => opt.value)
              )
            }
            className="w-full p-2 border rounded"
          >
            {products.map((prod) => (
              <option key={prod._id} value={prod._id}>
                {prod.name}
              </option>
            ))}
          </select>
        </div>
      )} */}
<div>
   <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
    Usage Per User
  </label>
      
              <input name="usageLimitPerUser" type="number" value={editForm.usageLimitPerUser ?? 1} onChange={handleCreateChange} placeholder="Usage per user" className="w-full p-2 border rounded" />

              </div>
              <label className="flex items-center gap-2">
                <input name="isActive" type="checkbox" checked={editForm.isActive} onChange={handleCreateChange as any} />
                Active
              </label>
              {editMessage && <p className="text-sm text-red-600">{editMessage}</p>}
              <div className="flex gap-2">
                <button type="submit" className="flex-1 py-2 bg-green-600 text-white rounded">Save</button>
                <button type="button" className="flex-1 py-2 bg-gray-200 rounded" onClick={() => { setEditing(null); setEditForm(null); }}>Cancel</button>
              </div>
            </form>
          )}
        </div>
      </Popup>
    </div>
  );
}
