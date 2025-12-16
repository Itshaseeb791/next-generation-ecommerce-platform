import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import dbConnect from "../../../lib/dbconnect";
import { getUserDate } from "@/helper/getUserData";
import Promotion from "../../../model/PromotionSchema";
import { isValidObjectId } from "mongoose";


export async function POST(req: Request) {
  try {
    await dbConnect();
    console.log("✅ MongoDB Connected");

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value || "";
    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const decoded = await getUserDate(token);
    if (!decoded) {
      return NextResponse.json(
        { success: false, message: "Invalid token" },
        { status: 401 }
      );
    }

    const body = await req.json();
    console.log("body",body)
    const {
      name,
      description,
    
        type, 
value , 
startDate, 
endDate,
      minPurchase,
      maxDiscount,
     
      usageLimit,
      usageLimitPerUser,
      priority,
      stackable,
      isActive,

      conditions = {
        appliesToAllProducts: false,
        allowedCategories: [],
        allowedProducts: [],
        excludedCategories: [],
        excludedProducts: []
      }
    } = body;

    // ===== Manual Validations =====
    const errors: Record<string, string> = {};

    if (!name || typeof name !== "string" || !name.trim()) {
      errors.name = "Promotion name is required and must be a non-empty string.";
    }

    if (!description || typeof description !== "string" || !description.trim()) {
      errors.description = "Promotion description is required.";
    }

    if (!type || !["percentage", "flat"].includes(type)) {
      errors.type = "Discount type must be 'percentage' or 'flat'.";
    }

    if (value == null || typeof value !== "number" || value <= 0) {
      errors.value = "Discount value must be a positive number.";
    }

    if (minPurchase != null && (typeof minPurchase !== "number" || minPurchase < 0)) {
      errors.minPurchase = "Minimum purchase must be a non-negative number.";
    }

    if (maxDiscount != null && (typeof maxDiscount !== "number" || maxDiscount <= 0)) {
      errors.maxDiscount = "Max discount must be greater than 0.";
    }

    if (!startDate || isNaN(Date.parse(startDate))) {
      errors.startDate = "Valid from date is required and must be a valid date.";
    }

    if (!endDate || isNaN(Date.parse(endDate))) {
      errors.endDate = "Valid till date is required and must be a valid date.";
    }

    if (startDate && endDate && new Date(startDate) >= new Date(endDate)) {
      errors.dateRange = "'Valid from' date must be earlier than 'Valid till' date.";
    }

    if (usageLimit != null && (typeof usageLimit !== "number" || usageLimit <= 0)) {
      errors.usageLimit = "Usage limit must be greater than 0 or empty for unlimited.";
    }

    if (usageLimitPerUser == null || typeof usageLimitPerUser !== "number" || usageLimitPerUser <= 0) {
      errors.usageLimitPerUser = "Usage limit per user must be a positive number.";
    }

    if (priority != null && (typeof priority !== "number" || priority < 1)) {
      errors.priority = "Priority must be a positive integer.";
    }

    if (typeof stackable !== "boolean") {
      errors.stackable = "Stackable must be true or false.";
    }

    if (typeof isActive !== "boolean") {
      errors.isActive = "isActive must be true or false.";
    }

    // If any validation errors found
    if (Object.keys(errors).length > 0) {
      console.warn("❌ Validation Failed:", errors);
      return NextResponse.json({ success: false, errors }, { status: 400 });
    }
 // ===== Create promotion =====
    const newPromotion = await Promotion.create({
      name: name.trim(),
      description: description.trim(),
      type,
      value,
      minPurchase: minPurchase ?? 0,
      maxDiscount: maxDiscount ?? null,
      startDate,
      endDate,
      usageLimit: usageLimit ?? null,
      usageLimitPerUser,
      priority: priority ?? 1,
      stackable,
       usageCount: 0,
      isActive,
      conditions,
        createdAt: new Date(),
  updatedAt:new Date()
    });

    console.log("✅ Promotion Created:", newPromotion);

    return NextResponse.json(
      { success: true, message: "Promotion created successfully", data: newPromotion },
      { status: 201 }
    );

  } catch (error: any) {
    console.error("❌ Error creating promotion:", error);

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
        Promotion.find().skip(skip).limit(limit).sort({createdAt: -1}),
        Promotion.countDocuments()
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
