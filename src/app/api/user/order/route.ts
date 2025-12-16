import { NextRequest,NextResponse } from "next/server";
import dbConnect from '../../../lib/dbconnect';
import order from '../../../model/orderSchema'
import { getUserDate } from "../../../../helper/getUserData";
import { cookies } from "next/headers";
import Product from '../../../model/productSchema'
// import User from " ../../../model/User"
import User from "../../../model/User"
import Cart from  '../../../model/cart'
import PromotionSchema from "@/app/model/PromotionSchema";


// ... (top imports)

export async function POST(req: NextRequest) {
  // console.log("api hit");

  await dbConnect();

  const cookieStore =await  cookies();
  const token = cookieStore.get("token")?.value || "";

  if (!token) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const userId = await getUserDate(token);
  if (!userId) {
    return NextResponse.json({ message: "User not found" }, { status: 401 });
  }

  const body = await req.json();
  // console.log('Full request body:', body)
  const { items, shippingAddress, paymentType, totalAmount,  totalSavings } = body;
  console.log(items ," items")

  if (!items || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ success: false, message: "Items are required" }, { status: 400 });
  }


  let backendTotalAmount = 0;
let backendTotalSavings = 0;
  // Validate stock availability
  for (const item of items) {
    const { productId, variantId, size, quantity, originalPrice,           // Original price before discount
  discountedPrice,// Price after promotion
  appliedPromotions} = item;

    if (!productId || !variantId || !size || !quantity) {
      return NextResponse.json({ success: false, message: "Invalid item format" }, { status: 400 });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
    }

    const variant = product.variants.id(variantId);
    if (!variant) {
      return NextResponse.json({ success: false, message: "Variant not found" }, { status: 404 });
    }

    const sizeData = variant.sizes.find((s: any) => s.size === size);
    if (!sizeData || sizeData.stock < quantity) {
      return NextResponse.json({
        success: false,
        message: `Not enough stock for size ${size}`,
      }, { status: 400 });
    }
    
   
  //  console.log ("apliedpromo",appliedPromotions)

     const backendprice=variant.price;
     console.log(backendprice," backend price")
     console.log(originalPrice," original price")
     let backendDiscountedPrice = Number(variant.price);
if (isNaN(backendDiscountedPrice)) {
  return NextResponse.json({
    success: false,
    message: `Invalid variant price for variant ${variantId}`,
  }, { status: 400 });
}
     if (originalPrice !== backendprice) {
      return NextResponse.json({ success: false, message: "Invalid original price" }, { status
        : 400 });
        

      }
      if(appliedPromotions&& appliedPromotions.length>0){
        for (const promoname of appliedPromotions) {
        
     const now = new Date();
const promo = await PromotionSchema.findOne({
  name: promoname,
  isActive: true,
  startDate: { $lte: now },
  endDate: { $gte: now },
});

if (!promo) {
  return NextResponse.json({
    success: false,
    message: `Promotion '${promoname}' is invalid, inactive, or expired.`
  }, { status: 400 });
}


      const productDoc = await Product.findById(productId, { category: 1 });
if (!productDoc) {
  return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
}

const prodCategory = productDoc.category;;
      // Check if promotion applies to product or category
     console.log("prodcat" ,prodCategory)




      if (promo.includeProducts?.length && !promo.includeProducts.includes(productId)) {
        return NextResponse.json({ success: false, message: `Promotion '${promoname}' does not apply to this product.` }, { status: 400 });
      }
      if (promo.includeCategories?.length && !promo.includeCategories.includes(prodCategory)) {
        return NextResponse.json({ success: false, message: `Promotion '${promoname}' does not apply to this category.` }, { status: 400 });
      }
      if (promo.excludeProducts?.length && promo.excludeProducts.includes(productId)) {
  return NextResponse.json({
    success: false,
    message: `Promotion '${promoname}' does not apply to this product.`
  }, { status: 400 });
}
  const promoValue = Number(promo.value) || 0;
  console.log(promoValue)
  
 if (promo.type === 'percentage') {
        backendDiscountedPrice = backendDiscountedPrice * (1 - promoValue/ 100)
        console.log(backendDiscountedPrice,"discountedPrice")
      } else if (promo.type === 'flat') {
        backendDiscountedPrice = backendDiscountedPrice - promoValue;
      }

}

      }
 backendDiscountedPrice = Math.max(0, Math.round(backendDiscountedPrice)); 
   backendTotalAmount += backendDiscountedPrice * quantity;
  backendTotalSavings += (originalPrice - backendDiscountedPrice) * quantity;

 const roundedBackendDiscount = Math.round(backendDiscountedPrice);
if (roundedBackendDiscount !== Math.round(discountedPrice)) {
  return NextResponse.json({
    success: false,
    message: `Discounted price mismatch for '${product.name}'. Expected: ${roundedBackendDiscount}, received: ${Math.round(discountedPrice)}`
  }, { status: 400 });
}
console.log(" beckenddiscountprice" , backendDiscountedPrice)
console.log(" discounted " , discountedPrice)
console.log(" total amount " , totalAmount)




      }
      backendTotalAmount = Math.round(backendTotalAmount);
backendTotalSavings = Math.round(backendTotalSavings);


const frontendTotalAmount = Math.round(totalAmount);
const frontendTotalSavings = Math.round(totalSavings);

if (backendTotalAmount !== frontendTotalAmount) {
  return NextResponse.json({
    success: false,
    message: `Total amount mismatch. Expected: ${backendTotalAmount}, received: ${frontendTotalAmount}`,
  }, { status: 400 });
}

if (backendTotalSavings !== frontendTotalSavings) {
  return NextResponse.json({
    success: false,
    message: `Total savings mismatch. Expected: ${backendTotalSavings}, received: ${frontendTotalSavings}`,
  }, { status: 400 });
}



     


  
  // const use=userId.toString();
  

const orderDoc = new order({
      // userId: userId.toString(),
      // items: items.map((item) => ({ ...item, userId: userId.toString() })),
       userId: userId.toString(), // ✅ FIX
  items,    
      shippingAddress,
      paymentType,
      totalAmount,
      totalSavings,
      status: "Pending",
    });

    // console.log("item" , orderDoc.items)
  // Update stock atomically
  for (const item of items) {
      const { productId, variantId, size, quantity } = item;
      const updateRes = await Product.updateOne(
        {
          _id: productId,
          "variants._id": variantId,
          "variants.sizes.size": size,
          "variants.sizes.stock": { $gte: quantity },
        },
        {
          $inc: {
            "variants.$[variant].sizes.$[size].stock": -quantity,
            "variants.$[variant].totalStock": -quantity,
          },
        },
        { arrayFilters: [{ "variant._id": variantId }, { "size.size": size }] }
      );

         if (updateRes.matchedCount === 0) {
        return NextResponse.json(
          { success: false, message: "Stock update failed (race condition)" },
          { status: 400 }
        );
      }
    }

 
   const cartDoc = await Cart.findOne({ userId });
    if (cartDoc) {
      cartDoc.items = cartDoc.items.filter((cartItem: any) => {
        return !items.some(
          (orderItem: any) =>
            cartItem.productId.toString() === orderItem.productId &&
            cartItem.variantId.toString() === orderItem.variantId &&
            cartItem.size === orderItem.size
        );
      });
      await cartDoc.save();
    }

    const result = await orderDoc.save();
    console.log("Order created:", result._id);
   return NextResponse.json(
      {
        success: true,
        orderId: result._id,
        totalAmount,
        totalSavings,
        itemsCount: items.length,
      },
      { status: 201 }
    );
    

}


export async function GET() {
  await dbConnect();

  const cookieStore =await  cookies();
  const token = cookieStore.get("token")?.value;
  // console.log("token",token)


  if (!token) {
    return NextResponse.json({ message: "Token not found" }, { status: 401 });
  }

  const userId = getUserDate(token);
  // console.log("userid",userId)
  if (!userId) {
    return NextResponse.json({ message: "Invalid token" }, { status: 401 });
  }

  try {
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    const defaultAddress = user.addresses?.find((addr: any) => addr.isDefault);
    if (!defaultAddress) {
      return NextResponse.json({ message: "Default address not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "Default address fetched successfully",
        address: defaultAddress,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching address:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}