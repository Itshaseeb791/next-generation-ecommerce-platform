'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface ICheckoutItem {
  productId: string;
  variantId: string;
  size: string;
  quantity: number;
  name: string;
  price: number;
  image: string;
}

interface IShippingDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
  country: string;
}

export default function Checkout() {
  const [checkoutItem, setCheckoutItem] = useState<ICheckoutItem[]>([]);
  const [defaultAddress, setDefaultAddress] = useState<IShippingDetails | null>(null);
  const [useDefaultAddress, setUseDefaultAddress] = useState(true);
  const [shippingDetails, setShippingDetails] = useState<IShippingDetails>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    zipCode: '',
    country: '',
  });

  const [paymentType, setPaymentType] = useState('COD');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Fetch checkout item from localStorage
  useEffect(() => {
    const item = localStorage.getItem("checkoutItem");
    if (item) {
      setCheckoutItem(JSON.parse(item));
    } else {
      router.push('/');
    }
  }, [router]);

  // Fetch default shipping address
  useEffect(() => {
    const fetchDefaultAddress = async () => {
      try {
        // const token = localStorage.getItem('token');
        // if (!token) return;

        const res = await fetch('/api/user/order', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            },
             credentials: "include", 
        
        });

        const data = await res.json();
        if (res.ok && data?.address) {
          setDefaultAddress(data.address);
          console.log("address",data.address);
        } else {
          setUseDefaultAddress(false); // fallback to manual entry
        }
      } catch (error) {
        console.error("Error fetching default address:", error);
        setUseDefaultAddress(false);
      }
    };

    fetchDefaultAddress();
  }, []);

  // Handle user input for new shipping address
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingDetails(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // Handle order placement
  const handlePlaceOrder = async () => {
    if (!checkoutItem) return;

    const addressToSend = useDefaultAddress ? defaultAddress : shippingDetails;
    if (!addressToSend || !addressToSend.address) {
      alert('Please provide a valid shipping address.');
      return;
    }

    // const token = localStorage.getItem('token');
    // if (!token) {
    //   alert('Please log in to place an order.');
    //   router.push('/login');
    //   return;
    // }

    const payload = {
      items: checkoutItem,
      shippingAddress: addressToSend,
      paymentType,
      totalAmount: checkoutItem.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  ),
    };
    console.log("payload" ,payload)

    try {
      setLoading(true);
      const res = await fetch('/api/user/order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        alert('Order placed successfully!');
        localStorage.removeItem("checkoutItem");
        router.push('/');
      } else {
        alert(data.error || 'Something went wrong');
      }
    } catch (err) {
      alert('Order failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!checkoutItem) return <div>Loading checkout item...</div>;

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>

      {/* Address Options */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Shipping Address</h2>
        <div className="flex gap-4 mb-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              checked={useDefaultAddress}
              onChange={() => setUseDefaultAddress(true)}
            />
            Use Default Address
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              checked={!useDefaultAddress}
              onChange={() => setUseDefaultAddress(false)}
            />
            Enter New Address
          </label>
        </div>

        {/* New Address Fields */}
        {!useDefaultAddress && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" name="firstName" placeholder="First Name" value={shippingDetails.firstName} onChange={handleInputChange} className="border p-2 rounded" />
            <input type="text" name="lastName" placeholder="Last Name" value={shippingDetails.lastName} onChange={handleInputChange} className="border p-2 rounded" />
            <input type="email" name="email" placeholder="Email" value={shippingDetails.email} onChange={handleInputChange} className="border p-2 rounded" />
            <input type="tel" name="phone" placeholder="Phone" value={shippingDetails.phone} onChange={handleInputChange} className="border p-2 rounded" />
            <input type="text" name="address" placeholder="Address" value={shippingDetails.address} onChange={handleInputChange} className="border p-2 rounded col-span-2" />
            <input type="text" name="city" placeholder="City" value={shippingDetails.city} onChange={handleInputChange} className="border p-2 rounded" />
            <input type="text" name="zipCode" placeholder="Zip Code" value={shippingDetails.zipCode} onChange={handleInputChange} className="border p-2 rounded" />
            <input type="text" name="country" placeholder="Country" value={shippingDetails.country} onChange={handleInputChange} className="border p-2 rounded" />
          </div>
        )}

        {/* Default Address Preview */}
        {useDefaultAddress && defaultAddress && (
          <div className="bg-gray-100 p-4 rounded mt-4 text-sm">
            <p><strong>{defaultAddress.firstName} {defaultAddress.lastName}</strong></p>
            <p>{defaultAddress.address}, {defaultAddress.city}, {defaultAddress.zipCode}</p>
            <p>{defaultAddress.country}</p>
            <p>{defaultAddress.email} | {defaultAddress.phone}</p>
          </div>
        )}
      </div>

      {/* Payment */}
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-2">Payment Method</h2>
        <select
          value={paymentType}
          onChange={(e) => setPaymentType(e.target.value)}
          className="w-full p-2 border rounded"
        >
          <option value="COD">Cash on Delivery</option>
        </select>
      </div>

      {/* Order Summary */}
     <div className="mb-6">
  <h2 className="text-xl font-semibold mb-2">Order Summary</h2>
  {checkoutItem.map((item, index) => (
    <div key={index} className="p-4 border rounded mb-4">
      <img
        src={item.image || '/placeholder.png'}
        alt={item.name}
        className="w-24 h-24 object-cover mb-2"
      />
      <p><strong>{item.name}</strong></p>
      <p>Quantity: {item.quantity}</p>
      <p>Price: ₹{item.price}</p>
      <p>Total: ₹{item.price * item.quantity}</p>
    </div>
  ))}
</div>
<p className="text-lg font-bold">
  Grand Total: ₹
  {checkoutItem.reduce((sum, item) => sum + item.price * item.quantity, 0)}
</p>



      {/* Place Order */}
      <button
        onClick={handlePlaceOrder}
        disabled={loading}
        className="w-full bg-black text-white py-3 rounded hover:bg-opacity-80 transition"
      >
        {loading ? 'Placing Order...' : 'Place Order'}
      </button>
    </div>
  );
}
