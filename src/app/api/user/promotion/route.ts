import { NextRequest,NextResponse } from "next/server";
import connectDB from "@/app/lib/dbconnect";
import PromotionSchema from "@/app/model/PromotionSchema";

export async function GET(request: NextRequest , response :NextResponse) {

    const now = new Date();
    console.log("now" , now)
    await connectDB
    try{
 
    const promotion = await PromotionSchema.find(
        {
            isActive: true,
            startDate: { $lte: now },
            endDate: { $gte: now },
        }
    )

console.log("promotion",promotion)
    //  console.log("promtion" ,promotion)
     return NextResponse.json(
        {
            success: true,
            message: "Promotion found",
             promotion
            }
        ,{status:200}
     )
    }
    catch(err:any){
        console.log("error on feting promotion" ,err)
          return NextResponse.json({
            success: false,
            error: "Error fetching promotion",
          } 
        ,{status:500})

     } 



}