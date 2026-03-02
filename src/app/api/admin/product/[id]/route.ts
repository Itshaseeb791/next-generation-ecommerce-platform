import { NextResponse, NextRequest } from "next/server";
import dbConnect from "../../../../lib/dbconnect";
import Product from "@/app/model/productSchema";
import { cookies } from "next/headers";
import { getUserDate } from "@/helper/getUserData";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();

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
        { message: "Product ID is required", success: false },
        { status: 400 }
      );
    }

    const product = await Product.findById(id);

    if (!product) {
      return NextResponse.json(
        { message: "Product not found", success: false },
        { status: 404 }
      );
    }

    await Product.findByIdAndDelete(id);

    return NextResponse.json(
      { message: "Product deleted successfully", success: true },
      { status: 200 }
    );

  } catch (err: any) {
    console.error(err);
    return NextResponse.json(
      { message: err.message || "Server error", success: false },
      { status: 500 }
    );
  }
}