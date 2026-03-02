import { NextRequest, NextResponse } from "next/server";
import dbConnect from "../../../../../lib/dbconnect";
import Promotion from "../../../../../model/PromotionSchema";
import { getUserDate } from "@/helper/getUserData";
import { cookies } from "next/headers";

// DELETE a promotion
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Get ID from params
    const { id } = await params;
    if (!id)
      return NextResponse.json(
        { message: "Coupon ID is required" },
        { status: 400 }
      );

    // Token validation
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value || "";
    if (!token)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const decoded = await getUserDate(token);
    if (!decoded)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    // Delete promotion
    const coupon = await Promotion.findByIdAndDelete(id);
    if (!coupon)
      return NextResponse.json({ message: "Coupon not found" }, { status: 404 });

    return NextResponse.json({ message: "Coupon deleted" }, { status: 200 });
  } catch (error) {
    console.error("DELETE Promotion Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// PATCH (update status) of a promotion
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await dbConnect();

    // Get ID from params
    const { id } = await params;
    if (!id)
      return NextResponse.json({ message: "ID is required" }, { status: 400 });

    // Token validation
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value || "";
    if (!token)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const decoded = await getUserDate(token);
    if (!decoded)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    // Get new status
    const { status } = await req.json();
    if (typeof status !== "boolean")
      return NextResponse.json(
        { message: "Status must be boolean" },
        { status: 400 }
      );

    // Update promotion
    const updatedCoupon = await Promotion.findByIdAndUpdate(
      id,
      { isActive: status },
      { new: true }
    );
    if (!updatedCoupon)
      return NextResponse.json({ message: "Coupon not found" }, { status: 404 });

    return NextResponse.json(
      { message: "Coupon updated successfully", data: updatedCoupon },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH Promotion Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}