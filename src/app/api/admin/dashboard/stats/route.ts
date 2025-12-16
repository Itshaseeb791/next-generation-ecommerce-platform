import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/dbconnect";
import User from "@/app/model/User"; // your User model
import Product from "@/app/model/productSchema";
import Order from "@/app/model/orderSchema"; // your Order model

export async function GET() {
  try {
    await dbConnect();

    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });

    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status: "Pending" });
    const completedOrders = await Order.countDocuments({ status: "Completed" });

    const revenueData = await Order.aggregate([
      { $match: { status: "Completed" } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
    ]);

    const totalRevenue = revenueData[0]?.totalRevenue || 0;

    return NextResponse.json({
      success: true,
      stats: {
        totalUsers,
        totalProducts,
        activeProducts,
        totalOrders,
        pendingOrders,
        completedOrders,
        totalRevenue,
      },
    });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ success: false, message: err.message });
  }
}