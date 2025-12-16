'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { Span } from 'next/dist/trace';

interface ICheckoutItem {
  productId: string;
  variantId: string;
  size: string;
  quantity: number;
  name: string;
  originalPrice: number,            // Original price before discount
  discountedPrice: number, // Price after promotion
  appliedPromotions: string[],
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
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const router = useRouter();

  const [orderSuccess, setOrderSuccess] = useState(false);
  const [orderId, setOrderId] = useState(null);
  const [previousPage, setPreviousPage] = useState('/');
  const [initialized, setInitialized] = useState(false); 

  useEffect(() => {
    // read prevPage safely (could be string or JSON)
    const prevRaw = sessionStorage.getItem('prevPage');
    if (prevRaw) {
      try {
        const parsed = JSON.parse(prevRaw);
        setPreviousPage(parsed?.url ?? parsed);
      } catch {
        setPreviousPage(prevRaw);
      }
    }

    
    // read checkout item
    const itemRaw = localStorage.getItem('checkoutItem');
    if (itemRaw) {
      try {
     
        setCheckoutItem(JSON.parse(itemRaw));
   
      } catch (e) {
        console.error('Invalid checkoutItem in localStorage', e);
        // fallback to redirect
        router.push('/');
        return;
      }
    } else {
      // no checkout item -> go back to home (or cart)
      router.push('/');
      return;
    }

    setInitialized(true);
  }, [router])


  useEffect(() => {
    const fetchDefaultAddress = async () => {
      try {
        const res = await fetch('/api/user/order', {
          method: 'GET',
          headers: { 'Content-Type': 'application/json' },
          credentials: "include",
        });

        const data = await res.json();
        if (res.ok && data?.address) {
          setDefaultAddress(data.address);
        } else {
          setUseDefaultAddress(false);
        }
      } catch (error) {
        console.error("Error fetching default address:", error);
        setUseDefaultAddress(false);
      }
    };

    fetchDefaultAddress();
  }, []);

  // Inside your component, before return
const totalSavings = checkoutItem.reduce(
  (sum, item) => sum + Math.max(0, (item.originalPrice - item.discountedPrice) * item.quantity),
  0
);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingDetails(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
      setErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const validateForm = () => {
    let newErrors: Record<string, string> = {};

    if (!checkoutItem.length) {
      newErrors.general = "Your cart is empty.";
    }

    if (!useDefaultAddress) {
      if (!shippingDetails.firstName.trim()) newErrors.firstName = "First name is required.";
      if (!shippingDetails.lastName.trim()) newErrors.lastName = "Last name is required.";
      if (!shippingDetails.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/))
        newErrors.email = "Invalid email format.";
      if (!shippingDetails.phone.match(/^\d{10}$/))
        newErrors.phone = "Phone must be 10 digits.";
      if (!shippingDetails.address.trim()) newErrors.address = "Address is required.";
      if (!shippingDetails.city.trim()) newErrors.city = "City is required.";
      if (!shippingDetails.zipCode.match(/^\d{4,6}$/))
        newErrors.zipCode = "Invalid zip code.";
      if (!shippingDetails.country.trim()) newErrors.country = "Country is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) return;
    if (!checkoutItem.length) return;

    const addressToSend = useDefaultAddress ? defaultAddress : shippingDetails;
    if (!addressToSend || !addressToSend.address) {
      alert('Please provide a valid shipping address.');
      return;
    }

    const totalAmount = checkoutItem.reduce((sum,item)=>
    sum+item.discountedPrice*item.quantity,0
    )
   const totalSavings = checkoutItem.reduce(
  (sum, item) => sum + Math.max(0, (item.originalPrice - item.discountedPrice) * item.quantity),
  0
);

    const payload = {
        items: checkoutItem.map((item) => ({
    ...item,
    price: item.discountedPrice,  // ✅ required by schema
    originalPrice: item.originalPrice, // optional, for reporting
    discountedPrice: item.discountedPrice // optional, clarity
  })),
      shippingAddress: addressToSend,
      paymentType,
       totalAmount,                     // total to pay after discounts
  totalSavings,
    };

    try {
      setLoading(true);
      setServerError(null);

      const res = await fetch('/api/user/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success('Order placed successfully!');
          localStorage.removeItem('checkoutItem');
        sessionStorage.removeItem('prevPage');
        setOrderSuccess(true);
        setOrderId(data?.orderId || null);
      } else if (data.errors && typeof data.errors === 'object') {
        setErrors(data.errors); // backend field errors
      } else {
        setServerError(data.error || data.message || "Something went wrong.");
      }
    } catch (err) {
      setServerError("Order failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!checkoutItem) return <div>Loading checkout item...</div>;

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      {errors.general && <p className="text-red-500">{errors.general}</p>}
      {serverError && <p className="text-red-500">{serverError}</p>}

      {!orderSuccess ? (
        <>
          <fieldset disabled={loading}>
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

              {!useDefaultAddress && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { name: "firstName", placeholder: "First Name" },
                    { name: "lastName", placeholder: "Last Name" },
                    { name: "email", placeholder: "Email", type: "email" },
                    { name: "phone", placeholder: "Phone", type: "tel" },
                    { name: "address", placeholder: "Address", colSpan: "col-span-2" },
                    { name: "city", placeholder: "City" },
                    { name: "zipCode", placeholder: "Zip Code" },
                    { name: "country", placeholder: "Country" }
                  ].map((field, i) => (
                    <div key={i} className={field.colSpan || ""}>
                      <input
                        type={field.type || "text"}
                        name={field.name}
                        placeholder={field.placeholder}
                        value={(shippingDetails as any)[field.name]}
                        onChange={handleInputChange}
                        className="border p-2 rounded w-full"
                      />
                      {errors[field.name] && (
                        <p className="text-red-500 text-sm">{errors[field.name]}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {useDefaultAddress && defaultAddress && (
                <div className="bg-gray-100 p-4 rounded mt-4 text-sm">
                  <p><strong>{defaultAddress.firstName} {defaultAddress.lastName}</strong></p>
                  <p>{defaultAddress.address}, {defaultAddress.city}, {defaultAddress.zipCode}</p>
                  <p>{defaultAddress.country}</p>
                  <p>{defaultAddress.email} | {defaultAddress.phone}</p>
                </div>
              )}
            </div>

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
                  <p>
                  {/* <p>Total: ₹{item.originalPrice * item.quantity}</p> */}
                  {
                    item.discountedPrice<item.originalPrice &&(
                      <span className='line-through text-gray-400'> ₹{item.originalPrice}</span>
                    )
                  }
                  <span className='text-green-600 font-bold'> ₹{item.discountedPrice}</span>
                  </p>


                  {item.appliedPromotions.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-1">
          {item.appliedPromotions.map((promo, i) => (
            <span
              key={i}
              className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full"
            >
              {promo}
            </span>
          ))}
        </div>
      )}
                </div>
              ))}
            </div>
            {/* <p className="text-lg font-bold">
              Grand Total: ₹
              {checkoutItem.reduce((sum, item) => sum + item.originalPrice * item.quantity, 0)}
            </p> */}
         
         {totalSavings > 0 && (
  <p className="text-green-600 font-semibold mt-2">
    You saved ₹{totalSavings.toLocaleString()} on this order!
  </p>
)}
          <p className="text-lg font-bold">
  Grand Total: ₹
  {checkoutItem.reduce((sum, item) => sum + item.discountedPrice ||item.originalPrice * item.quantity, 0)}
</p>
          </fieldset>

          <button
            onClick={handlePlaceOrder}
            disabled={loading}
            className="w-full bg-black text-white py-3 rounded hover:bg-opacity-80 transition"
          >
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>
        </>
      ) : (
        <div className="mt-8 text-center">
          <p className="text-green-600 text-lg font-semibold mb-4">
            🎉 Order placed successfully!
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => router.push(previousPage)}
              className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
            >
              Continue Shopping
            </button>
            <button
              onClick={() => router.push(`user`)}
              className="bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700"
            >
              Check Order
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
