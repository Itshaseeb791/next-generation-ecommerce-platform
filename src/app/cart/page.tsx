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
    <div className="p-6 max-w-4xl mx-auto"> {/* ✅ Updated Style */}
      <h1 className="text-2xl font-bold mb-6">Your Shopping Cart</h1> 
      {cartItems.length === 0 ? (
        <p className="text-gray-500">Your cart is empty.</p>
      ) : (
        cartItems.map((item: CartItem, index: number) => (
          <div
            key={`${item._id}-${item.size}`} 
              className="flex flex-col sm:flex-row sm:items-center justify-between border rounded-md p-4 shadow-sm gap-4 bg-white" // ✅ Better layou

         
          >
             {/* Selection checkbox */}
  <div className="flex items-center gap-4 w-full sm:w-auto">
            <input

  type="checkbox"
  checked={!!selectedItems.find(i => i._id === item._id && i.size === item.size)}
  onChange={() => toggleSelectedItem(item)}
//  className="flex items-center gap-4 w-full sm:w-auto"
/>
            {/* Image and Info */}
            {/* <div className="flex gap-4 items-center"> */}
             <Image
  src={typeof item.image === 'string' ? item.image : '/placeholder.png'}
  alt={item.product?.name || 'Product Image'}
  width={80}
  height={80}
  className="rounded object-cover"
/>
              <div>
                <p className="font-medium">{item?.name || 'Unnamed Product'}</p>
                <p className="text-sm text-gray-600">Size: {item.size} | Qty: {item.quantity}</p>
               {item.discountedPrice < item.originalPrice ? (
  <p className="text-sm">
    <span className="line-through text-gray-400 mr-2">
      Rs. {(item.originalPrice ?? 0).toLocaleString()}
    </span>
    <span className="text-green-600 font-medium">
      Rs. {(item.discountedPrice?? 0).toLocaleString()}
    </span>
  </p>
) : (
  <p className="text-sm">Rs. {(item.originalPrice??0).toLocaleString()}</p>
)}

{/* ✅ Show applied promotions */}
{item.appliedPromotions?.length > 0 && (
  <p className="text-xs text-blue-600">
    Promotions: {item.appliedPromotions.join(", ")}
  </p>
)}

              </div>
            </div>

            {/* Actions */}
            <div  className="flex items-center space-x-2 w-full sm:w-auto justify-end">
           {/* <div className="flex items-center border rounded overflow-hidden mx-60"> */}
              <button
                className="px-2 py-1 border"
                onClick={() =>
                  updateQuantity({ ...item, quantity: item.quantity + 1 })
                }
              >
                +
              </button>

              <button
                className="px-2 py-1 border"
                onClick={() =>
                  updateQuantity({ ...item, quantity: Math.max(item.quantity - 1, 1) })
                }
              >
                -
              </button>
                </div>
         <button
  disabled={!!disabledButtons[`${item._id}-${item.size}`]}
  className={`px-2 py-1 bg-red-500 text-white rounded transition
    ${disabledButtons[`${item._id}-${item.size}`] ? "opacity-50 cursor-not-allowed" : "hover:bg-red-600"}`}
  onClick={() => {
    setDisabledButtons(prev => ({ ...prev, [`${item._id}-${item.size}`]: true }));
    removeItem(item).finally(() => {
      // re-enable if needed
      setDisabledButtons(prev => ({ ...prev, [`${item._id}-${item.size}`]: false }));
    });
  }}
>
  {disabledButtons[`${item._id}-${item.size}`] ? "Removing..." : "Remove"}
</button>

            {/* </div> */}
          </div>
        ))
      )}
      {/* Total */}
      <div className="mt-6 font-semibold text-lg">
        Total: Rs. {(total?? 0).toLocaleString()}
      </div>
      <div className='mt-4'>
        <button
        // disabled={isDisabled}
        onClick={handlecheckout}
        className='bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition'
        disabled={cartItems.length==0}
        >
          Check Out
        </button>
      </div>
    </div>
  );
};

export default CartPage;
