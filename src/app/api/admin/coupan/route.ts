import { NextRequest, NextResponse } from "next/server";
import dbConnect from "../../../lib/dbconnect";
import Coupon from "../../../model/CoupanScehma";

import { getUserDate } from "@/helper/getUserData";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {

    await dbConnect();
    console.log("✅ MongoDB Connected");

    const  cookieStore= await cookies()
   const token = await cookieStore.get("token")?.value||"";
   if(!token){
    return NextResponse.json(
        { status: false, message: "unauthorized" },
        { status: 401 }

    )
   }
   const decoded = await getUserDate(token);
   if(!decoded){
    return new Response(JSON.stringify({ message: "Invalid token" }), {
        status: 401
    })
   }
    const body = await req.json();

    const {
      code,
      discountType,
      discountValue,
      minPurchase,
      maxDiscount,
      validFrom,
      validTill,
      usageLimit,
      usageLimitPerUser,
      isActive,
    } = body;

    // ===== Manual Validations =====
    const errors: Record<string, string> = {};

    if (!code || typeof code !== "string" || !code.trim()) {
      errors.code = "Coupon code is required and must be a non-empty string.";
    }

    if (!discountType || !["percentage", "flat"].includes(discountType)) {
      errors.discountType = "Discount type must be either 'percentage' or 'flat'.";
    }

    if (discountValue == null || typeof discountValue !== "number" || discountValue <= 0) {
      errors.discountValue = "Discount value must be a positive number.";
    }

    if (minPurchase != null && (typeof minPurchase !== "number" || minPurchase < 0)) {
      errors.minPurchase = "Minimum purchase must be a non-negative number.";
    }

    if (maxDiscount != null && (typeof maxDiscount !== "number" || maxDiscount <= 0)) {
      errors.maxDiscount = "Max discount must be greater than 0.";
    }

    if (!validFrom || isNaN(Date.parse(validFrom))) {
      errors.validFrom = "Valid from date is required and must be a valid date.";
    }

    if (!validTill || isNaN(Date.parse(validTill))) {
      errors.validTill = "Valid till date is required and must be a valid date.";
    }

    if (validFrom && validTill && new Date(validFrom) >= new Date(validTill)) {
      errors.dateRange = "'Valid from' date must be earlier than 'Valid till' date.";
    }

    if (usageLimit != null && (typeof usageLimit !== "number" || usageLimit <= 0)) {
      errors.usageLimit = "Usage limit must be greater than 0 or left empty for unlimited.";
    }

    if (usageLimitPerUser == null || typeof usageLimitPerUser !== "number" || usageLimitPerUser <= 0) {
      errors.usageLimitPerUser = "Usage limit per user must be a positive number.";
    }

    if (typeof isActive !== "boolean") {
      errors.isActive = "isActive must be true or false.";
    }

    // If any validation errors found
    if (Object.keys(errors).length > 0) {
      console.warn("❌ Validation Failed:", errors);
      return NextResponse.json({ success: false, errors }, { status: 400 });
    }

    // ===== Check for duplicate code =====
    const existing = await Coupon.findOne({ code: code.toUpperCase().trim() });
    if (existing) {
      return NextResponse.json(
        { success: false, message: "Coupon code already exists" },
        { status: 400 }
      );
    }

    // ===== Create coupon =====
    const newCoupon = await Coupon.create({
      code: code.toUpperCase().trim(),
      discountType,
      discountValue,
      minPurchase: minPurchase ?? 0,
      maxDiscount: maxDiscount ?? null,
      validFrom,
      validTill,
      usageLimit: usageLimit ?? null,
      usageLimitPerUser,
      isActive,
    });

    console.log("✅ Coupon Created:", newCoupon);

    return NextResponse.json(
      { success: true, message: "Coupon created successfully", data: newCoupon },
      { status: 201 }
    );

  } catch (error: any) {
    console.error("❌ Error creating coupon:", error);

    // Handle duplicate key error from MongoDB
    if (error.code === 11000) {
      return NextResponse.json(
        { success: false, message: "Coupon code already exists" },
        { status: 400 }
      );
    }

    // Handle Mongoose validation errors
    if (error.name === "ValidationError") {
      const mongooseErrors: Record<string, string> = {};
      for (let field in error.errors) {
        mongooseErrors[field] = error.errors[field].message;
      }
      return NextResponse.json({ success: false, errors: mongooseErrors }, { status: 400 });
    }

    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}



export async function GET(req:NextRequest, {params }: {params :{id :string}}) {

    try{
        await dbConnect()
          const  cookieStore= await cookies()
   const token = await cookieStore.get("token")?.value||"";
   if(!token){
    return NextResponse.json(
        { status: false, message: "unauthorized" },
        { status: 401 }

    )
   }
   const decoded = await getUserDate(token);
   if(!decoded){
    return new Response(JSON.stringify({ message: "Invalid token" }), {
        status: 401
    })
   }
        const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    
    if(page<1 || limit<1) {
        return NextResponse.json({ success: false, message: "Invalid page or limit" }, {status:400})
    }
     const skip = (page - 1) * limit;
     const [coupons,total]=await Promise.all([
        Coupon.find().skip(skip).limit(limit).sort({createdAt: -1}),
        Coupon.countDocuments()
     ])
if(!coupons){
    return NextResponse.json({ success: false, message: "No coupons found" }, {status
        :404})
}

        return NextResponse.json({
      coupons,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      totalCoupons: total,
    });
    }
    catch(err:any){
        console.error(err)
        return NextResponse.json({success:false,message:"Server error"},{status:500})
    }
    
}
