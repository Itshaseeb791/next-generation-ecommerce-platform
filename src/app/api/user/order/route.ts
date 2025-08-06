import { NextRequest,NextResponse } from "next/server";
import dbConnect from '../../../lib/dbconnect';
import order from '../../../model/orderSchema'
import { getUserDate } from "../../../../helper/getUserData";
import { cookies } from "next/headers";
import Product from '../../../model/productSchema'
// import User from " ../../../model/User"
import User from "../../../model/User"
import Cart from  '../../../model/cart'


// ... (top imports)

export async function POST(req: NextRequest) {
  console.log("api hit");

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
  console.log('Full request body:', body)
  const { items, shippingAddress, paymentType, totalAmount } = body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ success: false, message: "Items are required" }, { status: 400 });
  }

  // Validate stock availability
  for (const item of items) {
    const { productId, variantId, size, quantity } = item;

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
  }
  // const use=userId.toString();

  const itemsWithUserId = items.map(item => ({
  ...item,
  userId:userId.toString(), // ✅ Add this line
}));

  // Place order
  const orderDoc = new order({
    userId: userId.toString(),
    items:itemsWithUserId,
    shippingAddress,
    paymentType,
    totalAmount,
    status: "Pending",
  });

  // Update stock atomically
  for (const item of items) {
    const { productId, variantId, size, quantity } = item;

    await Product.updateOne(
      { _id: productId },
      {
        $inc: {
          "variants.$[variant].sizes.$[size].stock": -quantity,
          "variants.$[variant].totalStock": -quantity,
        },
      },
      {
        arrayFilters: [
          { "variant._id": variantId },
          { "size.size": size },
        ],
      }
    );
  }

 
  const cartDoc = await Cart.findOne({ userId });

 

if (cartDoc) {
  cartDoc.items = cartDoc.items.filter((cartItem: any) => {
    return !items.some((orderItem: any) =>
      cartItem.productId.toString() === orderItem.productId &&
      cartItem.variantId.toString() === orderItem.variantId &&
      cartItem.size === orderItem.size
    );
  });

  await cartDoc.save();
}
 const result = await orderDoc.save();
  console.log("Order created:", result._id);
  return NextResponse.json({ message: "Order created successfully" }, { status: 201 });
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