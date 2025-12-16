"use client"
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
  

interface Item {
  productId: string;
  variantId: string;
  name: string;
  color: string;
  size: string;
  price: number;
  quantity: number;
  image: string;
}

interface Address {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  email:string;
  zipcode: string;
}

interface Order {
    orderId:string;
_id: string;
  userId: string;
  items: Item[];
  paymentType: string;
  totalAmount: number;
  status: string;
  createdAt: string;
  shippingAddress: Address;
}

export default function OrderDetails() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
   const [showLogout, setShowLogout] = useState(false);
  const [error, setError] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const router = useRouter();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

    const fetchOrders = async () => {
        
        try {
    let url = "/api/admin/order";
const queryParams: string[] = [];

if (startDate && endDate) {
  queryParams.push(`start=${startDate}`, `end=${endDate}`);
}

if (statusFilter) {
  queryParams.push(`status=${statusFilter}`);
}

if (queryParams.length > 0) {
  url += `?${queryParams.join("&")}`;
}


    // const res = await fetch(url);
            const response = await fetch(url,
                {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        },
                        }
            );
            const data = await response.json();
            if(data.success){
                setOrders(data.data);
                setLoading(false);

            }
        }
        catch(err:any){
            setError(err.message);
            setLoading(false)

        }
    
    }
  useEffect(()=>{
  
fetchOrders()
  },[])
  useEffect(() => {
  fetchOrders();
}, [statusFilter]); // also run when status filter changes

 
     const handleDateSubmit = () => {
    fetchOrders();
  };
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
  

  if (loading) return <div>Loading...</div>

return (
<div className="flex min-h-screen bg-gray-50">
  {/* Main container with sidebar margin */}
  <div className="flex-1 ml-20 sm:ml-[104px] md:ml-24 lg:ml-44 p-6">
    
    {/* Header */}
    <header className="mb-6 border-b pb-2 flex justify-between items-center">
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
        </header>

    {/* flex h-screen w-full overflow-hidden  */}
      {/* Left: Orders List */}
      {/* w-1/3 bg-gray-100 overflow-y-auto  */}
       <div className="flex gap-4">
      {/* Left: Orders list */}
      <div className="w-1/3 bg-gray-100 overflow-y-auto max-h-[80vh] p-4 rounded">
          <div className="mb-4 flex gap-2 items-center">
        <input
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="border px-2 py-1"
        />
        <span>to</span>
        <input
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="border px-2 py-1"
        />
        <button
          onClick={handleDateSubmit}
          className="bg-blue-600 text-white px-4 py-1 rounded"
        >
          Filter
        </button>
        
        </div>
        <div className="mb-4 flex gap-2 items-center">
  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
    className="border px-2 py-1 rounded"
  > Produt By a stsatus :
    <option value="">All</option>
    <option value="Pending">Pending</option>
    <option value="Confirmed">Confirmed</option>
    <option value="Shipped">Shipped</option>
    <option value="Delivered">Delivered</option>
    <option value="Cancelled">Cancelled</option>
  </select>
  </div>
        <h2 className="text-xl font-bold mb-4">Recent Orders</h2>
        {orders?.map((order) => (
          <div
            key={order.orderId}
            onClick={() => setSelectedOrder(order)}
            className={`cursor-pointer p-4 rounded-lg mb-2 border ${
              selectedOrder?._id=== order._id
                ? 'bg-white border-blue-500 shadow-md'
                : 'bg-gray-50 hover:bg-white'
            }`}
          >
            <p className="text-sm text-gray-500">
              #{order?.orderId?.slice(-6).toUpperCase()}
            </p>
            {/* <p className="text-sm">: {order.userId}</p> */}
            <p className="text-sm">User: {order.userId}</p>
            <p className="text-sm">Status: {order.status}</p>
            <p className="text-sm">Total: ${(order.totalAmount ?? 0).toFixed(2)}
</p>
            <p className="text-xs text-gray-400">
              {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          
        ))}
       
     </div>
     
    {/* Right: Selected Order Details */}
      <div className="w-2/3 p-4 overflow-y-auto max-h-[80vh] bg-white rounded shadow">
        {selectedOrder ? (
          <div>
           <h2 className="text-xl font-bold mb-4">
  Order #{selectedOrder?.orderId?.slice(-6)?.toUpperCase()|| 'N/A'}
//    
</h2>

            <div className="mb-6">
              <h3 className="text-lg font-semibold">Shipping Address</h3>
              <p>{selectedOrder.shippingAddress.firstName}</p>
              <p>{selectedOrder.shippingAddress.lastName}</p>
              <p>{selectedOrder.shippingAddress.phone}</p>
              <p>{selectedOrder.shippingAddress.address}</p>
              <p>
                {selectedOrder.shippingAddress.city},{' '}
                {selectedOrder.shippingAddress.zipcode},{' '}
                {selectedOrder.shippingAddress.country}, {' '}
              </p>
            </div>

              <div className="mt-4">
  <label className="block font-semibold mb-1">Payment Type:</label>
  <input
    type="text"
    value={selectedOrder.paymentType}
    disabled
    className="border px-3 py-2 rounded bg-gray-100 w-full"
  />
</div>
<div>
    <label className="block font-semibold mb-1">Order Status:</label>
    <select
    value={selectedOrder.status}
    onChange={async(e)=>{
        const newStatus = e.target.value
     try {
        const orderId = selectedOrder?.orderId
        console.log("orderid",orderId)
       

if (!orderId) {
  toast.error("Order ID not found!");
  return;
}

  const response = await fetch(`/api/admin/order/${selectedOrder.orderId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status: newStatus }),
  });

  const data = await response.json();

  if (data.success) {
    toast.success("Status updated successfully!");

    // Format orderId from _id and assign it
  
// const formattedOrder = {
//   ...data.order,
//   orderId: data.updatedOrder.orderId,
// };
// ;

  setSelectedOrder(data.updatedOrder);


setOrders((prevOrders) =>
  Array.isArray(prevOrders)
    ? prevOrders.map((o) =>
        o.orderId === data.updatedOrder.orderId
          ? { ...o, status: data.updatedOrder.status, orderId: data.updatedOrder.orderId }
          : o
      )
    : []
);
  } else {
    toast.error(data.message || "Failed to update status.");
  }
} catch (error) {
  toast.error("Something went wrong while updating status.");
  console.error(error);
}
    //   if (data.success) {
    //       toast.success('Status updated!');
    //       // Update local state
    //       setSelectedOrder((prev) =>
    //         prev ? { ...prev, status: newStatus } : prev
    //       );
    //       setOrders((prevOrders) =>
    //         prevOrders.map((o) =>
    //           o.orderId === selectedOrder.orderId ? { ...o, status: newStatus } : o
    //         )
    //       );
    //     } else {
    //       toast.error(data?.message || 'Update failed');
    //     }
    //   } catch (err: any) {
    //     toast.error('Failed to update status');
    //     console.error(err);
    //   }
    }}
     className="border px-3 py-2 rounded w-full"
    >
         <option value="Pending">Pending</option>
    
    <option value="Shipped">Shipped</option>
    <option value="Delivered">Delivered</option>
    <option value="Cancelled">Cancelled</option>
    <option value="Confirmed">Confirmed</option>
  


    </select>
</div>

            <div>
  
              <h3 className="text-lg font-semibold mb-2">Items</h3>
              <div className="space-y-4">
                {selectedOrder?.items?.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 border p-3 rounded-lg"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div className="flex-1">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-sm text-gray-600">
                        Color: {item.color}, Size: {item.size}
                      </p>
                      <p className="text-sm">
                        Price: ${(item.price ?? 0).toFixed(2)}
 × {item.quantity}
                      </p>

                    </div>
                    <div className="font-bold">
                      ${((item.price ?? 0) * (item.quantity ?? 0)).toFixed(2)}

                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
        <p className="text-center text-lg font-semibold text-gray-600 mt-10">
  📦 Select an order to view details.
</p>
        )}
      </div>
    </div>
    </div>
     </div>
    );
}