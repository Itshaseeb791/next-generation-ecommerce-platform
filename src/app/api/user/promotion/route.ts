import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/app/lib/dbconnect";
import PromotionSchema from "@/app/model/PromotionSchema";

export async function GET(req: NextRequest) {
  try {
    // Connect to MongoDB
    await connectDB();

    const now = new Date();

    // Fetch active promotions
    const promotions = await PromotionSchema.find({
      isActive: true,
      startDate: { $lte: now },
      endDate: { $gte: now },
    });

    if (!promotions || promotions.length === 0) {
      return NextResponse.json(
        { success: false, message: "No active promotions found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Promotions fetched successfully", promotions },
      { status: 200 }
    );
  } catch (error: any) {
    console.error("Error fetching promotions:", error);
    return NextResponse.json(
      { success: false, message: "Error fetching promotions", error: error.message },
      { status: 500 }
    );
  }
}