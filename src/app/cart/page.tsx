'use client';

import { useEffect, useState } from 'react';
import { useCart, CartItem } from '../context/cartcontext';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import cart from '../model/cart';
const CartPage: React.FC = () => {

  const { cartItems, selectedItems, setSelectedItems, updateQuantity, removeItem, fetchCart } = useCart();

  const router = useRouter();
const [selectedCartItems, setSelectedCartItems] = useState<CartItem[]>([]); 
const [disabledButtons, setDisabledButtons] = useState<{ [key: string]: boolean }>({});
  useEffect(() => {
    fetchCart(); // ✅ Fetch from localStorage or DB
  }, []);

  useEffect(()=>{
    setSelectedItems(cartItems)
  },[cartItems])
const toggleSelectedItem = (item: CartItem) => {
  const isSelected = selectedItems.find(i => i._id === item._id && i.size === item.size);
  if (isSelected) {
    setSelectedItems(selectedItems.filter(i => i._id !== item._id || i.size !== item.size));
  } else {
    setSelectedItems([...selectedItems, item]);
  }
};



  const handlecheckout=()=>{
    console.log(cartItems)

       if (selectedItems.length === 0) {
      alert("Please select at least one item to checkout.");
      return;
    }
    console.log(selectedItems)
    //  localStorage.setItem('checkoutItem', JSON.stringify(checkoutItem));

  const checkoutItems = selectedItems.map((item) => ({
  productId: item.productId,
  variantId: item.variantId,
  size: item.size,
  quantity: item.quantity,
  name: item.name,
  originalPrice: item.originalPrice,
  discountedPrice: item.discountedPrice,
  appliedPromotions: item.appliedPromotions,
  image: item.image,
}));

console.log("checkout cart items ", checkoutItems)
  // Save to localStorage
  localStorage.setItem('checkoutItem', JSON.stringify(checkoutItems));
  const pageData = {
  url: window.location.href, // e.g., "https://example.com/product/abc123"
  timestamp: Date.now()
};
sessionStorage.setItem("prevPage", JSON.stringify(pageData));
    // localStorage.setItem("checkoutItem", JSON.stringify(selectedItems));
    router.push('/checkOut');

  }

  const total = selectedItems.reduce(
  (sum, item) => sum + item.quantity * item.discountedPrice,
  0
);
const totalSavings = selectedItems.reduce(
  (sum, item) => sum + Math.max(0, (item.originalPrice - item.discountedPrice) * item.quantity),
  0
);

return (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12 px-6">
    <div className="max-w-6xl mx-auto">

      {/* ================= HEADER ================= */}
      <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-10">
        Your Shopping Cart
      </h1>

      {/* ================= EMPTY STATE ================= */}
      {cartItems.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 p-12 text-center">
          <p className="text-gray-500 text-lg">Your cart is empty.</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-10">

          {/* ================= CART ITEMS ================= */}
          <div className="lg:col-span-2 space-y-6">

            {cartItems.map((item: CartItem) => (
              <div
                key={`${item._id}-${item.size}`}
                className="
                bg-white dark:bg-gray-900
                border border-gray-200 dark:border-gray-800
                rounded-2xl
                shadow-sm
                hover:shadow-md
                transition-all duration-300
                p-6
                flex flex-col sm:flex-row sm:items-center justify-between gap-6
              "
              >

                {/* LEFT SECTION */}
                <div className="flex items-center gap-5 flex-1">

                  <input
                    type="checkbox"
                    checked={!!selectedItems.find(i => i._id === item._id && i.size === item.size)}
                    onChange={() => toggleSelectedItem(item)}
                    className="w-5 h-5 accent-black"
                  />

                  <Image
                    src={typeof item.image === 'string' ? item.image : '/placeholder.png'}
                    alt={item.product?.name || 'Product Image'}
                    width={90}
                    height={90}
                    className="rounded-xl object-cover"
                  />

                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {item?.name || 'Unnamed Product'}
                    </p>

                    <p className="text-sm text-gray-500 mt-1">
                      Size: {item.size} • Qty: {item.quantity}
                    </p>

                    {/* PRICE */}
                    {item.discountedPrice < item.originalPrice ? (
                      <p className="mt-2 text-sm">
                        <span className="line-through text-gray-400 mr-2">
                          Rs. {(item.originalPrice ?? 0).toLocaleString()}
                        </span>
                        <span className="text-black dark:text-white font-semibold">
                          Rs. {(item.discountedPrice ?? 0).toLocaleString()}
                        </span>
                      </p>
                    ) : (
                      <p className="mt-2 font-semibold">
                        Rs. {(item.originalPrice ?? 0).toLocaleString()}
                      </p>
                    )}

                    {item.appliedPromotions?.length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        {item.appliedPromotions.join(", ")}
                      </p>
                    )}
                  </div>
                </div>

                {/* RIGHT SECTION */}
                <div className="flex items-center gap-4">

                  {/* Quantity Controls */}
                  <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <button
                      className="px-4 py-2 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                      onClick={() =>
                        updateQuantity({ ...item, quantity: Math.max(item.quantity - 1, 1) })
                      }
                    >
                      −
                    </button>

                    <span className="px-4 font-medium">
                      {item.quantity}
                    </span>

                    <button
                      className="px-4 py-2 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                      onClick={() =>
                        updateQuantity({ ...item, quantity: item.quantity + 1 })
                      }
                    >
                      +
                    </button>
                  </div>

                  {/* Remove Button */}
                  <button
                    disabled={!!disabledButtons[`${item._id}-${item.size}`]}
                    className={`
                      px-4 py-2 rounded-full text-sm font-medium
                      border border-gray-300 dark:border-gray-700
                      hover:bg-gray-100 dark:hover:bg-gray-800
                      transition-all duration-300
                      ${disabledButtons[`${item._id}-${item.size}`] ? "opacity-50 cursor-not-allowed" : ""}
                    `}
                    onClick={() => {
                      setDisabledButtons(prev => ({ ...prev, [`${item._id}-${item.size}`]: true }));
                      removeItem(item).finally(() => {
                        setDisabledButtons(prev => ({ ...prev, [`${item._id}-${item.size}`]: false }));
                      });
                    }}
                  >
                    {disabledButtons[`${item._id}-${item.size}`] ? "Removing..." : "Remove"}
                  </button>

                </div>
              </div>
            ))}
          </div>

          {/* ================= SUMMARY PANEL ================= */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm p-8 h-fit">

            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
              Order Summary
            </h2>

            <div className="space-y-4 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex justify-between">
                <span>Total</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  Rs. {(total ?? 0).toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between">
                <span>You Saved</span>
                <span className="font-semibold">
                  Rs. {(totalSavings ?? 0).toLocaleString()}
                </span>
              </div>
            </div>

            <button
              onClick={handlecheckout}
              disabled={cartItems.length === 0}
              className="
                w-full mt-8
                bg-black dark:bg-white
                text-white dark:text-black
                py-3 rounded-xl
                font-medium
                hover:opacity-90
                transition-all duration-300
                disabled:opacity-50 disabled:cursor-not-allowed
              "
            >
              Proceed to Checkout
            </button>

          </div>
        </div>
      )}
    </div>
  </div>
);
};

export default CartPage;
