// app/api/admin/product/route.ts
import { NextResponse } from "next/server";
import dbConnect from "../../../lib/dbconnect";
import Product from "@/app/model/productSchema";
import { cookies } from "next/headers";
import { getUserDate } from "@/helper/getUserData";

export async function GET(request: Request) {
  try {
    await dbConnect();

    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "5");
    const skip = (page - 1) * limit;

    const total = await Product.countDocuments();
    const products = await Product.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({ products, totalPages });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
