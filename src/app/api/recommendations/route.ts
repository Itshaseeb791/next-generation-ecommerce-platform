import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getUserDate } from "@/helper/getUserData";
import Product from "@/app/model/product";
import dbConnect from "../../lib/dbconnect";
import orderSchema from "@/app/model/orderSchema";

export async function POST(req: NextRequest) {
  try {
    // -------------------------------
    // DB Connection
    // -------------------------------
    await dbConnect();

    // -------------------------------
    // Auth: Get token from cookies
    // -------------------------------
    const cookiesStore = await cookies();
    const token = cookiesStore.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // -------------------------------
    // Decode user from token
    // -------------------------------
    const userId = await getUserDate(token);
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // -------------------------------
    // Fetch user cart history
    // -------------------------------
    const ordersHistory = await orderSchema.findOne({ userId });

    if (!ordersHistory || ordersHistory.items.length === 0) {
      return NextResponse.json(
        { success: false, message: "Cart is empty" },
        { status: 400 }
      );
    }

    // Extract purchased product IDs
    const userPurchases = ordersHistory.items.map((item: any) =>
      item.productId.toString()
    );

    // -------------------------------
    // Fetch products from DB
    // -------------------------------
    const products = await Product.find({}).lean();

    const formattedProducts = products.map((p: any) => {
      const mainVariant = p.variants[0];

      return {
        product_id: p._id.toString(),
        name: p.name,
        tags: Array.isArray(p.tags) ? p.tags.join(" ") : p.tags,
        image: mainVariant?.images?.[0] || "",
        originalPrice: mainVariant?.price || 0,
        discountedPrice:
          mainVariant?.discountedPrice || mainVariant?.price || 0,
      };
    });

    if (!formattedProducts || formattedProducts.length === 0) {
      return NextResponse.json(
        { success: false, message: "No products found" },
        { status: 400 }
      );
    }

    // -------------------------------
    // Prepare payload for AI model
    // -------------------------------
    const payload = {
      user_purchases: userPurchases,
      products: formattedProducts,
    };

    // -------------------------------
    // Call Flask AI API
    // -------------------------------
    const aiResponse = await fetch(
      "http://myaimodel.ddns.net:5000/recommend",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (!aiResponse.ok) {
      throw new Error("AI service failed");
    }

    const recommendations = await aiResponse.json();

    // -------------------------------
    // Return recommendations
    // -------------------------------
    return NextResponse.json({
      success: true,
      recommendations,
    });

  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: "Server Error" },
      { status: 500 }
    );
  }
}