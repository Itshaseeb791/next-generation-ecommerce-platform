// /app/api/user/orders/route.ts
import { NextRequest, NextResponse } from "next/server";
import dbConnect from "../../../lib/dbconnect";
import Order from "../../../model/orderSchema";
import { getUserDate } from "../../../../helper/getUserData";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  try {
    await dbConnect(); // ✅ Use await

    const cookiestore =await  cookies();
    const token = cookiestore.get("token")?.value || "";

    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized", success: false },
        { status: 401 }
      );
    }

    const userId = await getUserDate(token);

    if (!userId) {
      return NextResponse.json(
        { message: "Invalid user", success: false },
        { status: 401 }
      );
    }

    // ✅ Fetch orders of the user, newest first
    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .lean(); // get plain JS object for easier transformation
      console.log("order",orders)

    // ✅ If no orders, return empty array
      if (!orders || orders.length === 0) {
      return NextResponse.json({ success: true, orders: [] }, { status: 200 });
    }
    console.log("order",orders)

    // ✅ Optionally format the response

    const formattedOrders = orders.map((order: any) => ({
      _id: order._id,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
      status: order.status,
      paymentType: order.paymentType,
      totalAmount: order.totalAmount,
      shippingAddress: order.shippingAddress,
      items: order.items.map((item: any) => ({
        name: item.name,
        size: item.size,
        quantity: item.quantity,
         
 
        price: item.originalPrice,
        image: item.image,
         discountedPrice:item. discountedPrice,
         appliedPromotions:item.appliedPromotions,
        color: item.color, // if available
        variantId: item.variantId,
        productId: item.productId,
      })),
    }));
//  console.log("formatedorders",formattedOrders)
    return NextResponse.json(
      {
        success: true,
        orders: formattedOrders,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Server error while fetching orders.",
      },
      { status: 500 }
    );
  }
}
