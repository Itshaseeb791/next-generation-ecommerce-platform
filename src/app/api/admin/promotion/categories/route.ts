import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/dbconnect";
import product from "../../../../model/productSchema";

export async function GET() {
  await dbConnect();

  // Get unique category values from the collection
  const categories = await product.distinct("category");
console.log("category" , categories)
  return NextResponse.json(categories);
}
