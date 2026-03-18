import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getUserDate } from "@/helper/getUserData";
import Product from "@/app/model/product";
import Cart from "@/app/model/cart";
import dbConnect from "../../lib/dbconnect";
import orderSchema from "@/app/model/orderSchema";

export async function POST(req: NextRequest) {
  console.log("🔵 [1] Recommendation API hit");

  try {
    // -------------------------------
    // DB Connection
    // -------------------------------
    console.log("🔵 [2] Connecting to database...");
    await dbConnect();
    console.log("✅ [3] Database connected");

    // -------------------------------
    // Auth: Get token from cookies
    // -------------------------------
    console.log("🔵 [4] Reading cookies...");
    const cookiesStore = await cookies();
    const token = cookiesStore.get("token")?.value;
    console.log("🔍 [5] Token found:", !!token);

    if (!token) {
      console.error("❌ [6] No token found");
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // -------------------------------
    // Decode user from token
    // -------------------------------
    console.log("🔵 [7] Decoding user from token...");
    const userId = await getUserDate(token);
    console.log("🔍 [8] User ID:", userId);

    if (!userId) {
      console.error("❌ [9] Invalid token / user not found");
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // -------------------------------
    // Fetch user cart history
    // -------------------------------
    console.log("🔵 [10] Fetching cart for user:", userId);
    const ordersHistory = await orderSchema.findOne({ userId });
    console.log("🔍 [11] Cart Id:", !!ordersHistory);

    if (!ordersHistory || ordersHistory.items.length === 0) {
      console.warn("⚠️ [12] Cart is empty");
      return NextResponse.json(
        { success: false, message: "Cart is empty" },
        { status: 400 }
      );
    }

    console.log("📦 [13] Cart items count:", ordersHistory);

    // Extract purchased product IDs
    const userPurchases = ordersHistory.items.map((item: any) => {
      const pid = item.productId.toString();
      console.log("🛒 [14] Purchased productId:", pid);
      return pid;
    });
    console.log("🛒 [14] User purchased product IDs:", userPurchases);

    // -------------------------------
    // Fetch products from DB
    // -------------------------------
    console.log("🔵 [15] Fetching products from DB...");
    const products = await Product.find({}).lean();

const formattedProducts = products.map((p: any) => {
  // Pick the first variant (you can choose logic as needed)
  const mainVariant = p.variants[0];

  return {
    product_id: p._id.toString(),
    name: p.name,
    tags: Array.isArray(p.tags) ? p.tags.join(" ") : p.tags,
    image: mainVariant?.images?.[0] || "",  // ✅ pick first image, fallback to empty string
    originalPrice: mainVariant?.price || 0,
    discountedPrice: mainVariant?.discountedPrice || mainVariant?.price || 0, // optional
  };
});

console.log("📦 [16] Formatted products sample:", formattedProducts);

    console.log("📦 [16] Products fetched:", formattedProducts.length);

    if (!formattedProducts || formattedProducts.length === 0) {
      console.error("❌ [17] No products found in DB");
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
      products: formattedProducts,  // <-- MUST BE `products`
    };

    console.log("📤 [18] Payload prepared for AI model");
    console.log("📄 [19] Payload preview:", {
      user_purchases: payload.user_purchases,
      products_count: payload.products,
    });

    // -------------------------------
    // Call Flask AI API
    // -------------------------------
    console.log("🤖 [20] Calling Flask AI API...");
    const aiResponse = await fetch(
      "http://127.0.0.1:5000/recommend",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    console.log("🌐 [21] AI API status:", aiResponse.status);

    if (!aiResponse.ok) {
      console.error("❌ [22] AI service failed");
      throw new Error("AI service failed");
    }

    const recommendations = await aiResponse.json();
    console.log(
      "✅ [23] Recommendations received:",
      recommendations.length
    );

    // -------------------------------
    // Return recommendations
    // -------------------------------
    console.log("🚀 [24] Sending response to frontend",recommendations);
    return NextResponse.json({
      success: true,
      recommendations,
    });

  } catch (error: any) {
    console.error("🔥 [ERROR] Recommendation Error:", error);
    return NextResponse.json(
      { success: false, message: "Server Error" },
      { status: 500 }
    );
  }
}