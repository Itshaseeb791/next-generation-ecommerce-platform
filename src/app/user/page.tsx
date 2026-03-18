"use client"
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { METHODS } from "http";

const UserProfile = () => {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [order,setOrder]=useState<any[]>([])
  

  const [newAddress, setNewAddress] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
    country: '',
    isDefault: false,
  });

  useEffect(()=>{
    const fetchuser = async () => { 
     const response = await fetch('/api/user/profile/address', {
  method: "GET",
  headers: {
    'Content-Type': 'application/json',
  }

});

const data =await response.json();
if(data.success){
  setUser(data.user);
  console.log(data.user)

}
setLoading(false)
    }
    fetchuser()
  },[])
  const deleteAddress = async (id: string) => {
    const response = await fetch(`/api/user/profile/address/delete`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ addressId: id }), // ✅ send in body
  });
    
    const data = await response.json();
    if(data.success){
      setUser(data.user);
      }


  }
const setDefault = async (id: string) => {
  console.log("id from front end ", id);
  try{

  const res = await fetch("/api/user/profile/address/default", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ addressId: id }),
  });

  const data = await res.json();

    if (!res.ok) {
      console.error("Error setting default address:", data.message || data.error);
      return;
    }

    if (data.success) {
      setUser(data.user); // Update user state with new default address
      console.log("Default address updated successfully:", data.user);
    }
  } catch (error) {
    console.error("Request failed:", error);
  }
};

useEffect(()=>{
  const fetchorder=async()=>{
  const response=await fetch("api/user/orderdetail",
  {
    method:"GET",
    headers:{
      "Content-Type":"application/json",
      },
       })
      const data =await response.json();
      if(data.success){
        setOrder(data.orders);
        }
        else{
          console.log("Error fetching order");
        }
      
      }
      
fetchorder()
      
      },[])

  const handleAddAddress = async () => {
    const res = await fetch("/api/user/profile/address", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newAddress),
    });
    const data = await res.json();
    if (data.success) {
      console.log("user data ",data)
//      setUser({
//   ...user,
//   addresses: newAddress.isDefault
//     ? [newAddress, ...(user.addresses ?? []).map((a: any) => ({ ...a, isDefault: false }))]
//     : [...(user.addresses ?? []), newAddress],
// });
setUser(data.user)
      setShowForm(false);
      setNewAddress({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        zipCode: '',
        country: '',
        isDefault: false,
      });
    }
  };

if (loading) {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <p className="text-center text-gray-500">Loading...</p>
    </div>
  );
}

return (
  <div className="p-6 max-w-6xl mx-auto space-y-10">
    {/* ================= PROFILE HEADER ================= */}
    <section className="text-center space-y-2">
      <h2 className="text-3xl font-bold">
        {user?.firstname} {user?.lastname}
      </h2>
      <p className="text-gray-500 text-sm">{user?.email}</p>
    </section>

    {/* ================= ADD ADDRESS BUTTON ================= */}
    {!showForm && (
      <div className="flex justify-center">
        <button
          onClick={() => setShowForm(true)}
          className="bg-black text-white px-6 py-2 rounded-md hover:bg-gray-800 transition"
        >
          + Add New Address
        </button>
      </div>
    )}

    {/* ================= ADDRESS FORM ================= */}
    {showForm && (
      <section className="bg-white p-6 rounded-xl shadow-md border space-y-6">
        <h3 className="text-xl font-semibold">Add New Address</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { key: "firstName", placeholder: "First Name" },
            { key: "lastName", placeholder: "Last Name" },
            { key: "email", placeholder: "Email", type: "email" },
            { key: "phone", placeholder: "Phone" },
            { key: "address", placeholder: "Street Address" },
            { key: "city", placeholder: "City" },
            { key: "zipCode", placeholder: "Zip Code" },
            { key: "country", placeholder: "Country" },
          ].map((field: any) => (
            <input
              key={field.key}
              type={field.type || "text"}
              placeholder={field.placeholder}
              className="input"
              value={(newAddress as any)[field.key]}
              onChange={(e) =>
                setNewAddress({
                  ...newAddress,
                  [field.key]: e.target.value,
                })
              }
            />
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={newAddress.isDefault}
              onChange={(e) =>
                setNewAddress({
                  ...newAddress,
                  isDefault: e.target.checked,
                })
              }
            />
            Set as default
          </label>

          <div className="flex gap-3">
            <button
              onClick={handleAddAddress}
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
            >
              Save
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      </section>
    )}

    {/* ================= ADDRESS + ORDERS ================= */}
    <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      
      {/* -------- SAVED ADDRESSES -------- */}
      <div className="space-y-6">
        <h3 className="text-xl font-semibold">Saved Addresses</h3>

        {user?.addresses?.length ? (
          user.addresses.map((addr: any, index: number) => (
            <div
              key={index}
              className="border rounded-xl p-5 bg-white shadow-sm relative space-y-3"
            >
              {addr.isDefault && (
                <span className="absolute top-3 right-3 text-xs bg-green-600 text-white px-2 py-1 rounded-full">
                  Default
                </span>
              )}

              <div className="space-y-1 text-sm">
                <p className="font-semibold text-base">
                  {addr.firstName} {addr.lastName}
                </p>
                <p className="text-gray-600">{addr.email}</p>
                <p className="text-gray-600">{addr.phone}</p>
                <p className="text-gray-800">
                  {addr.address}, {addr.city}, {addr.zipCode},{" "}
                  {addr.country}
                </p>
              </div>

              <div className="flex gap-3 pt-2 flex-wrap">
                {!addr.isDefault && (
                  <button
                    onClick={() => setDefault(addr._id)}
                    className="text-sm px-4 py-2 border border-black rounded hover:bg-black hover:text-white transition"
                  >
                    Set as Default
                  </button>
                )}
                <button
                  onClick={() => deleteAddress(addr._id)}
                  className="text-sm px-4 py-2 border border-red-500 text-red-600 rounded hover:bg-red-600 hover:text-white transition"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-500">
            No addresses available.
          </p>
        )}
      </div>

      {/* -------- ORDER HISTORY -------- */}
      <div className="space-y-6">
        <h3 className="text-xl font-semibold">Order History</h3>

        {order.length ? (
          order.map((ord: any, index: number) => (
            <div
              key={index}
              className="border rounded-xl p-5 bg-white shadow-md space-y-5"
            >
              <div className="text-sm space-y-1 text-gray-600">
                <p>
                  Order ID:{" "}
                  <span className="font-medium text-black">
                    {ord._id}
                  </span>
                </p>
                <p>
                  Date:{" "}
                  {new Date(ord.createdAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
                <p>
                  Status:{" "}
                  <span className="text-blue-600 font-medium">
                    {ord.status}
                  </span>
                </p>
                <p>
                  Payment:{" "}
                  <span className="text-green-600 font-medium">
                    {ord.paymentType}
                  </span>
                </p>
                <p>
                  Total:{" "}
                  <span className="font-semibold text-black">
                    Rs. {ord.totalAmount}
                  </span>
                </p>
              </div>

              <div className="border-t pt-4 space-y-3">
                {ord.items.map((item: any, i: number) => (
                  <div key={i} className="flex gap-4 items-start">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="text-sm space-y-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-gray-600">
                        Size: {item.size} | Qty: {item.quantity}
                      </p>
                      <p className="font-semibold">
                        Rs. {item.price}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-3 text-sm text-gray-600">
                <p>
                  Ship To:{" "}
                  <span className="font-medium text-black">
                    {ord.shippingAddress.firstName}{" "}
                    {ord.shippingAddress.lastName},{" "}
                    {ord.shippingAddress.address},{" "}
                    {ord.shippingAddress.city},{" "}
                    {ord.shippingAddress.zipCode},{" "}
                    {ord.shippingAddress.country}
                  </span>
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-500">
            You haven't placed any orders yet.
          </p>
        )}
      </div>
    </section>
  </div>
);
};

export default UserProfile;
