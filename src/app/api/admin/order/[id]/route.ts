import { NextRequest, NextResponse } from "next/server";
import { getUserDate } from "@/helper/getUserData";
import Order from "@/app/model/orderSchema";
import { cookies } from "next/headers";
import connectDB from "@/app/lib/dbconnect";
import Product from "@/app/model/product";

export async function PATCH(req: NextRequest , {params} :{params: {id:string}} ) {
  await connectDB();
 
  try {
  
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
    const {status}=await req.json()
    if(!status)
    
{        return NextResponse.json(
    { message: "status not found ", success: false },
    { status: 401 }
    );

}  
  if (!params?.id) {
      return new Response("Order ID is required", { status: 400 });
    }
const order= await Order.findByIdAndUpdate(params.id,{status},
{new:true}
)
if(!order){
    return NextResponse.json(
        { message: "Order not found", success: false },
        { status: 404 }
        );
}
const updatedOrder = {
  ...order.toObject(),
  orderId: order._id.toString(),
};
console.log("updatedorder", updatedOrder);
console.log("order",updatedOrder.orderId)

return NextResponse.json(
    { message: "Order updated successfully", success: true ,updatedOrder},
    { status: 200 }
    );
   
     
  } catch (error) {
    console.error("Admin order GET error:", error);
    return NextResponse.json(
      { message: "Server error", success: false },
      { status: 500 }
    );
  }
}
