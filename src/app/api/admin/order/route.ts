import { NextRequest, NextResponse } from "next/server";
import { getUserDate } from "@/helper/getUserData";
import Order from "@/app/model/orderSchema";
import { cookies } from "next/headers";
import connectDB from "@/app/lib/dbconnect";
import Product from "@/app/model/product";

export async function GET(req: NextRequest) {
  await connectDB();
    const { searchParams } = new URL(req.url);
  const start = searchParams.get("start");
  const end = searchParams.get("end");

   const status = searchParams.get("status");
  try {
      let query: any = {};

    if (start && end) {
      query.createdAt = {
        $gte: new Date(start),
        $lte: new Date(end),
      };
    }
   if (status) {
  query.status = status;
}
    const cookieStore =await cookies();
    const token = cookieStore.get("token")?.value || "";

 
    if (!token) {
      return NextResponse.json(
        { message: "Unauthorized", success: false },
        { status: 401 }
      );
    }

    const decoded = await getUserDate(token);

    if (!decoded) {
      return NextResponse.json(
        { message: "Unauthorized", success: false },
        { status: 401 }
      );
    }

   
   
     const orders = await Order.find(query)
      .sort({ createdAt: -1 })     
        .limit(start && end ? 100 : 5); 
    //   console.log("orders",orders)
//     orders.forEach(order => {
//   console.log("Order ID:", order._id, "Items:", order.items);
// });


    const formattedOrders = orders.map((order) => ({
      orderId: order._id,
      userId: order.userId,
 items: Array.isArray(order.items)
  ? order.items.map((item: any) => ({
      productId: item.productId,
      variantId: item.variantId,
      name: item.name,
      color: item.color,
      size: item.size,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
    }))
  : [],
      paymentType: order.paymentType,
      totalAmount: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt,
      shippingAddress: order.shippingAddress,
    }));
// console.log("formated", formattedOrders);
console.log("Formatted Orders Items", formattedOrders.map(f => f.items));

    return NextResponse.json({ success: true, data: formattedOrders },{status:200});
  } catch (error) {
    console.error("Admin order GET error:", error);
    return NextResponse.json(
      { message: "Server error", success: false },
      { status: 500 }
    );
  }
}
