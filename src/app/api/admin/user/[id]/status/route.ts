import User from "../../../../../model/User";
import connectDB from "../../../../../lib/dbconnect";
import { cookies } from "next/headers";
import { NextResponse, NextRequest } from "next/server";
import { getUserDate } from "../../../../../../helper/getUserData";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params
    const { id } = await params;
    if (!id) {
      return NextResponse.json({ message: "User ID is required" }, { status: 400 });
    }

    // Parse request body
    const { isActive } = await req.json();
    if (typeof isActive !== "boolean") {
      return NextResponse.json({ message: "isActive must be a boolean" }, { status: 400 });
    }

    // Get token from cookies
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value || "";
    if (!token) {
      return NextResponse.json({ message: "Token does not exist" }, { status: 401 });
    }

    // Validate token
    const decoded = await getUserDate(token);
    if (!decoded) {
      return NextResponse.json({ message: "Invalid token" }, { status: 401 });
    }

    // Prevent self status change
    if (decoded.id === id) {
      return NextResponse.json(
        { message: "You cannot change the status of your own account" },
        { status: 403 }
      );
    }

    // Connect to DB
    await connectDB();

    // Update user status
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { isActive },
      { new: true }
    ).select("-password");

    if (!updatedUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Status updated successfully", user: updatedUser }, { status: 200 });
  } catch (error: any) {
    console.error("PATCH User Status Error:", error);
    return NextResponse.json({ message: "Server Error", error: error.message }, { status: 500 });
  }
}