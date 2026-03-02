export const runtime = "nodejs";

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import connectDB from "../../../../lib/dbconnect";
import User from "../../../../model/User";
import { getUserDate } from "@/helper/getUserData";

// DELETE a user
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id)
      return NextResponse.json({ message: "User ID is required" }, { status: 400 });

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value || "";
    if (!token)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const decoded = await getUserDate(token);
    if (!decoded)
      return NextResponse.json({ message: "Invalid token" }, { status: 401 });

    await connectDB();

    const userDel = await User.findByIdAndDelete(id);
    if (!userDel)
      return NextResponse.json({ message: "User not found" }, { status: 404 });

    return NextResponse.json({ message: "User deleted successfully" }, { status: 200 });
  } catch (error: any) {
    console.error("DELETE User Error:", error);
    return NextResponse.json({ message: "Server Error", error: error.message }, { status: 500 });
  }
}

// GET user details
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value || "";
    if (!token)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const decoded = await getUserDate(token);
    if (!decoded)
      return NextResponse.json({ message: "Invalid token" }, { status: 401 });

    await connectDB();

    const user = await User.findById(id).select("-password");
    if (!user)
      return NextResponse.json({ message: "User not found" }, { status: 404 });

    return NextResponse.json(user, { status: 200 });
  } catch (error: any) {
    console.error("GET User Error:", error);
    return NextResponse.json({ message: "Server Error", error: error.message }, { status: 500 });
  }
}

// UPDATE user details
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value || "";
    if (!token)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const decoded = await getUserDate(token);
    if (!decoded)
      return NextResponse.json({ message: "Invalid token" }, { status: 401 });

    await connectDB();

    const currentAdmin = await User.findById(decoded).select("-password");
    if (!currentAdmin)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { firstname, lastname, role, isActive, email } = await req.json();

    if (currentAdmin.email === email)
      return NextResponse.json(
        { message: "You are not authorized to perform this action" },
        { status: 403 }
      );

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { firstname, lastname, role, isActive },
      { new: true }
    );

    if (!updatedUser)
      return NextResponse.json({ message: "User not found" }, { status: 404 });

    return NextResponse.json(
      { message: "User updated successfully", user: updatedUser },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("PUT User Error:", error);
    return NextResponse.json({ message: "Server Error", error: error.message }, { status: 500 });
  }
}