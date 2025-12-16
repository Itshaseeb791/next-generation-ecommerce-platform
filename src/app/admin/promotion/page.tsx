"use client";
import React, { useState, useEffect } from "react";
import Popup from "reactjs-popup";
import "reactjs-popup/dist/index.css";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter } from "next/navigation";

type PromoType = "percentage" | "flat";

export interface PromotionCondition {
  appliesToAllProducts: boolean;
  allowedCategories: string[];
  allowedProducts: string[];
  excludedCategories: string[];
  excludedProducts: string[];
}

interface Category {
  _id: string;
  name: string;
}

interface Product {
  _id: string;
  name: string;
}



export interface Promotion {
  _id?: string;
  name: string;
  description?: string;
  code?: string;
  type: PromoType;
  value: number;
  minPurchase?: number;
  maxDiscount?: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  stackable?: boolean;
  priority?: number;
  usageLimit?: number | null;
  usageLimitPerUser?: number | null;
  usageCount?: number;
  metadata?: Record<string, any>;
  conditions: PromotionCondition;
  createdAt?: string;
  updatedAt?: string;
}

const Page = () => {
  const [showLogout, setShowLogout] = useState(false);
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
   const [page, setPage] = useState(1);
   
    const limit = 10;
  const [errors, setErrors] = useState<Partial<Record<keyof Promotion, string>>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [promotions, setpromotions] = useState<Promotion[]>([]);
  const [createMessage,setCreateMessage]=useState("")
    const [totalPages, setTotalPages] = useState(1);
    const [toggling, setToggling] = useState<{ [key: string]: boolean }>({});


//     const [categories, setCategories] = useState([]);
// const [products, setProducts] = useState([]);
// const [products, setProducts] = useState<Product[]>([]);
const [searchQuery, setSearchQuery] = useState("");

const [categories, setCategories] = useState<Category[]>([]);
const [products, setProducts] = useState<any[]>([]);

const [promotion, setPromotion] = useState<Promotion>({
  name: "",
  description: "",
  code: "",
  type: "percentage", // or "fixed"
  value: 0,
  minPurchase: 0,
  maxDiscount: ""as any ,
  startDate: "",
  endDate: "",
  isActive: true,
  stackable: false,
  priority: 0,
  usageLimit: null,
  usageLimitPerUser: 1,
  usageCount: 0,
  metadata: {},
  conditions: {
    appliesToAllProducts: false,
    allowedCategories: [],
    allowedProducts: [],
    excludedCategories: [],
    excludedProducts: []
  }
});
  const [conditionType, setConditionType] = useState("all"); // default all

  // Filter products for search
  const filteredProducts = products?.filter((prod: any) =>
    prod.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  
 


  const isoToDateInput = (iso?: string) => {
    if (!iso) return "";
    try {
      return new Date(iso).toISOString().slice(0, 10);
    } catch {
      return iso.slice(0, 10);
    }
  };

   const validateField = (name: string, value: any) => {
  let error = "";

  switch (name) {
    case "name":
      if (!value.trim()) error = "Promotion name is required.";
      else if (value.length < 3) error = "Name must be at least 3 characters.";
      else if (value.length > 100) error = "Name cannot exceed 100 characters.";
      break;

    case "description":
      if (!value.trim()) error = "Description is required.";
      else if (value.length > 250)
        error = "Description cannot exceed 250 characters.";
      break;

    case "code":
      if (!value.trim()) error = "Coupon code is required.";
      break;

    case "type":
      if (!["percentage", "flat"].includes(value))
        error = "Invalid discount type.";
      break;

    case "value":
      if (value === "" || Number(value) <= 0)
        error = "Discount value must be greater than 0.";
      else if (
        promotion.type === "percentage" &&
        (Number(value) < 1 || Number(value) > 100)
      ) {
        error = "Percentage discount must be between 1 and 100.";
      }
      break;

    case "minPurchase":
      if (value !== "" && Number(value) < 0)
        error = "Minimum purchase cannot be negative.";
      break;

    case "maxDiscount":
      if (value !== "" && Number(value) < 0)
        error = "Max discount cannot be negative.";
      break;

    case "startDate":
      if (!value) error = "Start date is required.";
      else if (isNaN(new Date(value).getTime())) error = "Invalid date.";
      else if (promotion.endDate && new Date(value) >= new Date(promotion.endDate)) {
        error = "Start date must be before end date.";
      }
      break;

    case "endDate":
      if (!value) error = "End date is required.";
      else if (isNaN(new Date(value).getTime())) error = "Invalid date.";
      else if (promotion.startDate && new Date(value) <= new Date(promotion.startDate)) {
        error = "End date must be after start date.";
      }
      break;

    case "usageLimit":
      if (value !== "" && Number(value) <= 0)
        error = "Usage limit must be greater than 0 or left empty.";
      break;

    case "usageLimitPerUser":
      if (value !== "" && Number(value) <= 0)
        error = "Usage per user must be greater than 0.";
      else if (
        promotion.usageLimit &&
        value !== "" &&
        Number(value) > Number(promotion.usageLimit)
      ) {
        error = "Per-user limit cannot exceed total usage limit.";
      }
      break;

    case "priority":
      if (value === "" || Number(value) < 1)
        error = "Priority must be at least 1.";
      break;

    default:
      break;
  }

  return error;
};

const validateConditions = (promo: Promotion, conditionType: string) => {
  let error = "";

  switch (conditionType) {
    case "includeProducts":
      if (promo.conditions.allowedProducts.length === 0) {
        error = "Please select at least one product.";
      }
      break;

    case "includeCategories":
      if (promo.conditions.allowedCategories.length === 0) {
        error = "Please select at least one category.";
      }
      break;

    case "excludeProducts":
      // allowed to be empty, but must be array
      if (!Array.isArray(promo.conditions.excludedProducts)) {
        error = "Excluded products must be an array.";
      }
      break;

    case "excludeCategories":
      if (!Array.isArray(promo.conditions.excludedCategories)) {
        error = "Excluded categories must be an array.";
      }
      break;

    default:
      break;
  }

  return error;
};

const handleCreateChange = (
  e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
) => {
  const target = e.target;
  const { name, value, type } = target;

  let val: any = value;

  // Handle checkboxes (like stackable)
  if (type === "checkbox" && target instanceof HTMLInputElement) {
    val = target.checked;
  }
  // Handle numbers (like priority)
  else if (type === "number") {
    val = value === "" ? "" : Number(value);
  }

  // ✅ build updated promotion first
  const updatedPromotion = { ...promotion, [name]: val };

  // ✅ update state
  setPromotion(updatedPromotion);

  // ✅ validate this field
  const error = validateField(name, val);

  // ✅ validate conditions against the updated promotion
  const conditionError = validateConditions(updatedPromotion, conditionType);

  // ✅ update errors
  setErrors((prev) => ({
    ...prev,
    [name]: error,
    conditions: conditionError,
  }));

  // ✅ re-validate related dates
  if (
    (name === "startDate" && updatedPromotion.endDate) ||
    (name === "endDate" && updatedPromotion.startDate)
  ) {
    const otherField = name === "startDate" ? "endDate" : "startDate";
    const otherValue = updatedPromotion[otherField as keyof Promotion];
    const otherError = validateField(otherField, otherValue);
    setErrors((prev) => ({ ...prev, [otherField]: otherError }));
  }
};




const toggleActive=async(promo : Promotion)=>{
  if(!promo._id)
    return 
   setToggling((prev) => ({ ...prev, [promo._id as string]: true }));
  try{

  const res = await fetch(`/api/admin/promotion/status/${promo._id}`, {
      method: "PATCH", // use PATCH to match your API
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: !promo.isActive }), // send 'status' boolean as API expects
    });
      const data= await res.json()
    if (!res.ok) {
       throw new Error(data?.message || data?.error || "Status update failed");
     }
 
     toast.success("Status updated successfully");
 
     setpromotions((prevpromotion) =>
       prevpromotion.map((x) => (x._id === promo._id ? { ...x, isActive: !x.isActive } : x))
     );
   } catch (err: any) {
     toast.error(err.message || "Status update failed");
   }
    finally {
    setToggling((prev:any) => ({ ...prev, [promo._id as string]: false }));
  }
 };




  


   const fetchPromotions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/promotion?page=${page}&limit=${limit}`, {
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
        setpromotions(data);
        setTotalPages(1);
      } else {
        setpromotions(data.coupons ?? data.items ?? []);
        setTotalPages(data.totalPages ?? 1);
      }
    } catch (err: any) {
      setError(err.message || "Failed to fetch coupons");
    } finally {
      setLoading(false);
    }
  };


   useEffect(() => {
      fetchPromotions();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [Page]);
const handleCreateSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  // Clear previous errors & message
  setErrors({});
  setCreateMessage("");

  // Validate all fields
  // const newErrors: Record<string, string> = {};

  // Object.entries(promotion).forEach(([key, value]) => {
  //   if (typeof value !== "object") {
  //     const err = validateField(key, value);
  //     if (err) newErrors[key] = err;
  //   }
  // });

  // const conditionError = validateConditions(promotion, conditionType);
  // if (conditionError) newErrors.conditions = conditionError;

  // If there are errors, set them and stop

  // if (Object.keys(newErrors).length > 0) {

  if(hasErrors){
    // setErrors();
    setCreateMessage("Please fix validation errors before submitting.");
    return;
  }

  // ✅ No errors, proceed with submit
  try {
    const res = await fetch("/api/admin/promotion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(promotion),
    });

    const data = await res.json();

      if (!res.ok) {
      // ✅ If backend sent validation errors
      if (data?.errors && typeof data.errors === "object") {
        setErrors(data.errors); // set field errors
      }

      // ✅ If backend sent only message (Unauthorized, Server error, etc.)
      setCreateMessage(data.message || "Create failed");

      toast.error(data.message || "Create failed");
      return;
    }

    toast.success("Promotion created successfully");
    setCreateOpen(false);

    // Reset form
    setPromotion({
      name: "",
      description: "",
      code: "",
      type: "percentage",
      value: 0,
      minPurchase: 0,
      maxDiscount: 0,
      startDate: "",
      endDate: "",
      isActive: true,
      stackable: false,
      priority: 0,
      usageLimit: null,
      usageLimitPerUser: null,
      usageCount: 0,
      conditions: {
        appliesToAllProducts: false,
        allowedCategories: [],
        allowedProducts: [],
        excludedCategories: [],
        excludedProducts: []
      }
    });
    setErrors({});
    setCreateMessage("");
  } catch (err: any) {
    setCreateMessage(err.message || "Create failed");
// setCreateMessage(err.errors || " create Failed" )

    toast.error(err.message || "Create failed");
  }
};


  useEffect(() => {
  if (createOpen) {
    document.body.style.overflow = "hidden"; // disable background scroll
  } else {
    document.body.style.overflow = "auto"; // re-enable when closed
  }
}, [createOpen]);
const fetchCategories = async () => {
  const res = await fetch("/api/admin/promotion/categories");
  const data = await res.json();
  setCategories(data);
};

const searchProducts = async (query: string) => {
  setSearchQuery(query);
  if (query.length < 2) return; 
  const res = await fetch(`/api/admin/promotion/products?q=${encodeURIComponent(query)}`);
  const data = await res.json();
  setProducts(data);
};
useEffect(() => {
  if (searchQuery.length < 2) return;

  const fetchProducts = async () => {
    try{

    
    const res = await fetch(`/api/admin/promotion/products?q=${searchQuery}`);
    const data = await res.json();

    // ✅ make sure it's always an array
    setProducts(Array.isArray(data) ? data : data.products || []);
    }
    catch (err: any) {
      console.error(err)
      }
  fetchPromotions()
  };

  fetchProducts();
}, [searchQuery]);

 useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/admin/promotion/categories");
        const data = await res.json();
        setCategories(data);
         fetchPromotions()
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };
    fetchCategories();
  }, []);

const hasErrors =
  Object.values(errors).some((msg) => msg && msg.length > 0)
  //  ||
  // !promotion.name.trim() ||
  // !promotion.description?.trim() ||
  // !promotion.startDate ||
  // !promotion.endDate;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <main className="flex-1 p-6 ml-20 sm:ml-[104px] md:ml-24 lg:ml-44">
        {/* Header */}
        <header className="mb-6 border-b pb-2 flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-800">Promotion Management</h1>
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
                d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 
                11.37C3.242 11.226 4.805 10 8 10s4.757 
                1.225 5.468 2.37A7 7 0 0 0 8 1"
              />
            </svg>
            {showLogout && (
              <div className="absolute left-1/2 transform -translate-x-1/2 top-full mt-0 bg-white rounded-lg shadow-lg w-40">
                <ul className="text-gray-700 font-medium">
                  <li>
                    <button
                      onClick={async () => {
                        try {
                          const res = await fetch("/api/auth/logout", {
                            method: "GET",
                            credentials: "include",
                          });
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

        {/* Promotions Table */}
   <div className="shadow-lg rounded-2xl overflow-hidden border border-gray-200">
  {/* Header */}
  <div className="flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-4">
    <h2 className="text-xl font-semibold text-white">🎉 Promotions</h2>
    <button
      onClick={() => setCreateOpen(true)}
      className="bg-white text-blue-600 font-medium px-4 py-2 rounded-lg shadow hover:bg-gray-100 transition"
    >
      + Create
    </button>
  </div>

  {/* Table / Loader */}
  <div className="bg-white">
    {loading ? (
      <div className="p-6 text-center text-gray-600">Loading promotions...</div>
    ) : error ? (
      <div className="p-6 text-center text-red-500 font-medium">{error}</div>
    ) : (
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 border-b text-gray-700">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Name</th>
              <th className="px-4 py-3 text-left font-medium">Type</th>
              <th className="px-4 py-3 text-left font-medium">Value</th>
              <th className="px-4 py-3 text-left font-medium">Valid From</th>
              <th className="px-4 py-3 text-left font-medium">Valid Till</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium">Allowed Categories</th>
              <th className="px-4 py-3 text-left font-medium">Allowed Products</th>
              <th className="px-4 py-3 text-left font-medium">Excluded Products</th>
              <th className="px-4 py-3 text-left font-medium">Excluded Categories</th>
              <th className="px-4 py-3 text-center font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {promotions.map((c) => (
              <tr key={c._id} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3">{c.name}</td>
                <td className="px-4 py-3 capitalize">{c.type}</td>
                <td className="px-4 py-3">{c.value}</td>
                <td className="px-4 py-3">{c.startDate ? isoToDateInput(c.startDate) : "-"}</td>
                <td className="px-4 py-3">{c.endDate ? isoToDateInput(c.endDate) : "-"}</td>
             <td className="px-4 py-3">
  <div className="flex items-center gap-2">
    {toggling[c._id as string] ? (
      <div className="flex items-center gap-2">
        <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-sm text-blue-600">Updating...</span>
      </div>
    ) : (
      <>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={c.isActive}
            onChange={() => toggleActive(c)}
          />
          <div className="w-11 h-6 bg-gray-300 rounded-full peer-checked:bg-green-600 transition-all duration-300" />
          <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform duration-300 peer-checked:translate-x-5" />
        </label>
        <span className="ml-2 text-sm text-gray-700">
          {c.isActive ? "Active" : "Inactive"}
        </span>
      </>
    )}
  </div>
</td>

                <td className="px-4 py-3">{c.conditions?.allowedCategories?.length ? c.conditions.allowedCategories.join(", ") : "-"}</td>
                <td className="px-4 py-3">{c.conditions?.allowedProducts?.length ? c.conditions.allowedProducts.join(", ") : "-"}</td>
                <td className="px-4 py-3">{c.conditions?.excludedProducts?.length ? c.conditions.excludedProducts.join(", ") : "-"}</td>
                <td className="px-4 py-3">{c.conditions?.excludedCategories?.length ? c.conditions.excludedCategories.join(", ") : "-"}</td>
                <td className="px-4 py-3 flex items-center justify-center gap-2">
                  <button className="bg-blue-500 text-white px-3 py-1 rounded-md hover:bg-blue-600 transition">Edit</button>
                  <button className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 transition">Delete</button>
                </td>
              </tr>
            ))}

            {promotions.length === 0 && (
              <tr>
                <td colSpan={11} className="px-4 py-6 text-center text-gray-500">
                  No promotions found 🚫
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    )}
  </div>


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
 

<Popup open={createOpen} onClose={() => setCreateOpen(false)} modal
   contentStyle={{ borderRadius: "8px", padding: 0 }} >
    <div className="max-w-[900px] w-[90%] max-h-[90vh] overflow-y-auto ounded-[10%] p-6">
    <div className="flex justify-between items-center bg-gradient-to-r from-blue-600 to-blue-500 px-6 py-4  mb-4">
      <h2 className="text-xl font-semibold text-white mb-1.5">Create Promotion</h2>
      <button onClick={() => setCreateOpen(false)} className="text-red-600 font-bold text-2xl">✕</button>
    </div>

    <form className="space-y-3" onSubmit={handleCreateSubmit}>





<div className="flex flex-col gap-4">
  {/* Radio Selector */}
  <div className="grid grid-cols-2 gap-2">
    {[
      { type: "all", label: "All Products" },
      { type: "includeProducts", label: "Include Products" },
      { type: "includeCategories", label: "Include Categories" },
      { type: "excludeProducts", label: "Exclude Products" },
      { type: "excludeCategories", label: "Exclude Categories" },
    ].map(({ type, label }) => (
      <label
        key={type}
        className={`flex items-center gap-2 p-2 border rounded-lg cursor-pointer transition 
          ${conditionType === type ? "bg-blue-50 border-blue-500" : "bg-white hover:bg-gray-50"}`}
      >
        <input
          type="radio"
          name="conditionType"
          value={type}
          checked={conditionType === type}
          onChange={() => setConditionType(type)}
        />
        <span className="font-medium">{label}</span>
      </label>
    ))}
  </div>

      {/* Conditional Blocks */}
      {conditionType === "includeProducts" && (
        <div>
          <input
            type="text"
            placeholder="Search products..."
            className="w-full border p-2 rounded mb-2"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="max-h-40 overflow-y-auto border rounded bg-white shadow p-2">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((prod: any) => (
                <label key={prod._id} className="flex items-center gap-2 p-1 hover:bg-gray-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promotion.conditions.allowedProducts.includes(prod._id)}
                 onChange={(e) => {
  const updated = e.target.checked
    ? [...promotion.conditions.allowedProducts, prod._id]
    : promotion.conditions.allowedProducts.filter((id: string) => id !== prod._id);

  const newPromotion = {
    ...promotion,
    conditions: { ...promotion.conditions, allowedProducts: updated },
  };

  setPromotion(newPromotion);

  // ✅ Re-validate conditions immediately
  const conditionError = validateConditions(newPromotion, conditionType);
  setErrors((prev) => ({ ...prev, conditions: conditionError }));
}}
                  />
                  {prod.variants?.[0]?.images?.[0] && (
                    <img src={prod.variants[0].images[0]} alt={prod.name} className="w-10 h-10 object-cover rounded" />
                  )}
                  {prod.name}
                </label>
              ))
            ) : (
              <p className="text-gray-500">No products found</p>
            )}
          </div>
        </div>
      )}

      {conditionType === "includeCategories" && (
        <div className="border p-2 rounded">
          <p className="font-medium">Select Categories</p>
          {categories.map((cat: any) => (
            <label key={cat} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={promotion.conditions.allowedCategories.includes(cat)}
            onChange={(e) => {
  const updated = e.target.checked
    ? [...promotion.conditions.allowedCategories, cat]
    : promotion.conditions.allowedCategories.filter((c: string) => c !== cat);

  const newPromotion = {
    ...promotion,
    conditions: { ...promotion.conditions, allowedCategories: updated },
  };

  setPromotion(newPromotion);

  // ✅ Re-validate conditions
  const conditionError = validateConditions(newPromotion, conditionType);
  setErrors((prev) => ({ ...prev, conditions: conditionError }));
}}
              />
              {cat}
            </label>
          ))}
        </div>
      )}

      {conditionType === "excludeProducts" && (
        <div>
          <input
            type="text"
            placeholder="Search products..."
            className="w-full border p-2 rounded mb-2"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="max-h-40 overflow-y-auto border rounded bg-white shadow p-2">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((prod: any) => (
                <label key={prod._id} className="flex items-center gap-2 p-1 hover:bg-gray-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={promotion.conditions.excludedProducts.includes(prod._id)}
               onChange={(e) => {
  const updated = e.target.checked
    ? [...promotion.conditions.excludedProducts, prod._id]
    : promotion.conditions.excludedProducts.filter((id: string) => id !== prod._id);

  const newPromotion = {
    ...promotion,
    conditions: { ...promotion.conditions, excludedProducts: updated },
  };

  setPromotion(newPromotion);

  // ✅ Re-validate conditions
  const conditionError = validateConditions(newPromotion, conditionType);
  setErrors((prev) => ({ ...prev, conditions: conditionError }));
}}
                  />
                  {prod.variants?.[0]?.images?.[0] && (
                    <img src={prod.variants[0].images[0]} alt={prod.name} className="w-10 h-10 object-cover rounded" />
                  )}
                  {prod.name}
                </label>
              ))
            ) : (
              <p className="text-gray-500">No products found</p>
            )}
          </div>
        </div>
      )}

      {conditionType === "excludeCategories" && (
        <div className="border p-2 rounded">
          <p className="font-medium">Exclude Categories</p>
          {categories.map((cat: any) => (
            <label key={cat} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={promotion.conditions.excludedCategories.includes(cat)}
              onChange={(e) => {
  const updated = e.target.checked
    ? [...promotion.conditions.excludedCategories, cat]
    : promotion.conditions.excludedCategories.filter((c: string) => c !== cat);

  const newPromotion = {
    ...promotion,
    conditions: { ...promotion.conditions, excludedCategories: updated },
  };

  setPromotion(newPromotion);

  // ✅ Re-validate conditions
  const conditionError = validateConditions(newPromotion, conditionType);
  setErrors((prev) => ({ ...prev, conditions: conditionError }));
}}
              />
              {cat}
            </label>
          ))}
        </div>
      )}
      </div>
{errors.conditions && (
  <p className="text-red-500 text-sm">{errors.conditions}</p>
)}


      <input
        type="text"
        name="name"
        value={promotion.name}
        onChange={handleCreateChange}
        placeholder="Enter promotion name"
        className="w-full p-2 border rounded"
        required
      />
      {errors.name && <p className="text-red-500 text-sm">{errors.name}</p>}

      <input
        type="text"
        name="description"               
        value={promotion.description ?? ""}
        onChange={handleCreateChange}
        placeholder="Enter promotion description"
        className="w-full p-2 border rounded"
        required
      />
      {errors.description && <p className="text-red-500 text-sm">{errors.description}</p>}

      <select
        name="type"                     
        value={promotion.type}
        onChange={handleCreateChange}
        className="w-full p-2 border rounded"
      >
        <option value="percentage">Percentage</option>
        <option value="flat">Flat</option>
      </select>
      {errors.type && <p className="text-red-500 text-sm">{errors.type}</p>}

      <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
          Discount Value {promotion.type === "percentage" ? "(%)" : "(Flat Amount)"}
        </label>
        <input
          name="value"                    
          type="number"
          value={promotion.value ?? ""}
          onChange={handleCreateChange}
          placeholder="Discount Value"
          className="w-full p-2 border rounded"
          required
        />
        {errors.value && <p className="text-red-500 text-sm">{errors.value}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
          Minimum Purchase
        </label>
        <input
          name="minPurchase"
          type="number"
          value={promotion.minPurchase ?? ""}
          onChange={handleCreateChange}
          placeholder="Minimum Purchase (optional)"
          className="w-full p-2 border rounded"
        />
        {errors.minPurchase && <p className="text-red-500 text-sm">{errors.minPurchase}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
          Max Discount
        </label>
        <input
          name="maxDiscount"
          type="number"
          value={promotion.maxDiscount ?? ""}
          onChange={handleCreateChange}
          placeholder="Max Discount (optional)"
          className="w-full p-2 border rounded"
        />
        {errors.maxDiscount && <p className="text-red-500 text-sm">{errors.maxDiscount}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
          Validity Period
        </label>
        <div className="flex gap-2">
          <input
            name="startDate"             
            type="date"
            value={promotion.startDate ?? ""}
            onChange={handleCreateChange}
            className="w-1/2 p-2 border rounded"
            required
          />
          {errors.startDate && <p className="text-red-500 text-sm">{errors.startDate}</p>}

          <input
            name="endDate"              
            type="date"
            value={promotion.endDate ?? ""}   
            onChange={handleCreateChange}
            className="w-1/2 p-2 border rounded"
            required
          />
          {errors.endDate && <p className="text-red-500 text-sm">{errors.endDate}</p>}
        </div>
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
          Usage Limit
        </label>
        <input
          name="usageLimit"
          type="number"
          value={promotion.usageLimit ?? ""}
          onChange={handleCreateChange}
          placeholder="Leave empty for unlimited"
          className="w-full p-2 border rounded"
        />
        {errors.usageLimit && <p className="text-red-500 text-sm">{errors.usageLimit}</p>}
      </div>

      <div>
        <label className="block text-sm font-bold text-gray-800 tracking-wide uppercase mb-2">
          Usage Per User
        </label>
        <input
          name="usageLimitPerUser"
          type="number"
          value={promotion.usageLimitPerUser ?? ""}  
          onChange={handleCreateChange}
          placeholder="Usage per user"
          className="w-full p-2 border rounded"
        />
        {errors.usageLimitPerUser && <p className="text-red-500 text-sm">{errors.usageLimitPerUser}</p>}
      </div>

      <label>
        Priority:
        <input
          type="number"
          name="priority"
          value={promotion.priority ?? 1}
          onChange={handleCreateChange}
          className="w-full p-2 border rounded"
          min={1}
        />
      </label>

      <label className="flex items-center gap-2">
        <input
          name="isActive"
          type="checkbox"
          checked={promotion.isActive}
          onChange={handleCreateChange as any}
          disabled
        />
        Active
      </label>

      <label className="flex items-center gap-2 font-bold">
        Stackable:
        <input
          type="checkbox"
          name="stackable"
          checked={promotion.stackable || false}
          onChange={handleCreateChange}
        />
      </label>

      {createMessage && <p className="text-sm text-red-600">{createMessage}</p>}
{/* {errors.value && <p className="text-red-500">{errors.value}</p>} */}

      <button
  type="submit"
  disabled={hasErrors}
  className={`w-full py-2 rounded ${
    hasErrors
      ? "bg-gray-400 cursor-not-allowed"
      : "bg-blue-600 text-white hover:bg-blue-700"
  }`}
>
  Create promotion
</button>
    </form>
  </div>
</Popup>

        </div>
    //   </main>
    // </div>
  );
};

export default Page;
