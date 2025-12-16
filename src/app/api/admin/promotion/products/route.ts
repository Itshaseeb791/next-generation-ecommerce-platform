import { NextResponse } from "next/server";
import dbConnect from "../../../../lib/dbconnect";
import product from "../../../../model/productSchema";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") || "";
  console.log("querry api hit ")

  await dbConnect();
  if(!query)  return NextResponse.json({ message: "Please enter a search query" }, { status: 400 });
  const products = await product.find({
    name: { $regex: query, $options: "i" }
  }).limit(20);
  // console.log("product",products)


  return NextResponse.json(products);
}
