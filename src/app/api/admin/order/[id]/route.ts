import { NextRequest, NextResponse } from "next/server";
import { getUserDate } from "@/helper/getUserData";
import Order from "@/app/model/orderSchema";
import { cookies } from "next/headers";
import connectDB from "@/app/lib/dbconnect";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connectDB();

  try {
    const cookieStore = await cookies();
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

    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { message: "Order ID is required", success: false },
        { status: 400 }
      );
    }

    const { status } = await req.json();

    if (typeof status !== "string") {
      return NextResponse.json(
        { message: "Status is required", success: false },
        { status: 400 }
      );
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!order) {
      return NextResponse.json(
        { message: "Order not found", success: false },
        { status: 404 }
      );
    }

    const updatedOrder = {
      ...order.toObject(),
      orderId: order._id.toString(),
    };

    return NextResponse.json(
      {
        message: "Order updated successfully",
        success: true,
        updatedOrder,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Admin order PATCH error:", error);
    return NextResponse.json(
      { message: "Server error", success: false },
      { status: 500 }
    );
  }
}