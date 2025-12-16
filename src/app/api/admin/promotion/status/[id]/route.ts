import { NextRequest, NextResponse } from "next/server";
import dbConnect from "../../../../../lib/dbconnect";
import promotion from "../../../../../model/PromotionSchema";

import { getUserDate } from "@/helper/getUserData";
import { cookies } from "next/headers";

export async function DELETE( req :NextRequest,{params }:{ params : { id : string } } ) {

    try{
        await dbConnect()
        const cookieStore =await cookies()
        const token =await cookieStore.get("token")?.value||""
        if(!token){
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
                );
            
        }
        const decoded = await getUserDate(token);
        if(!decoded){
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
                );
        }
        const id =await params?.id;
        if(!id){
            return NextResponse.json(
                { message: "coupan id is required" },
                { status: 400 }
                );

        }
        if(id){
            const coupon = await promotion.findByIdAndDelete(id);
            if(!coupon){
                return NextResponse.json(
                    { message: "coupan not found" },
                    { status: 404 }
                    );
                    }
                    return NextResponse.json(
                        { message: "coupan deleted" },
                        { status: 200 }
                        );
                    
        }

    }
    catch (error:any) {
        console.error(error);
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
            );

    }
    
}


export async function PATCH(req :NextRequest, {params}:{params :{ id:string}}){
    try{
        await dbConnect()
        const cookiestore=await cookies()
        const token = await cookiestore.get('token')?.value||" ";

        if(!token){
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
                );
        }
        const decoded =await getUserDate(token)
        if(!decoded){
            return NextResponse.json(
                { message: "Unauthorized" },
                { status: 401 }
                );
                }
                const id=await params?.id;
                if(!id){
                    return NextResponse.json(
                        { message: "id is required" },
                        { status: 400 }
                        );
                }
                const {status} =await req.json()
                console.log("status" , status)



     if (typeof status !== "boolean") {
  return NextResponse.json(
    { message: "status is required and must be boolean" },
    { status: 400 }
  );
}


               const updateCopan= await promotion.findByIdAndUpdate(
                id,
                {isActive:status},
                {new:true}
               )
               if(!updateCopan){
                return NextResponse.json(
                    { message: "Coupon not found" },
                    { status: 404 }
                    );
                    }

                    console.log("update promotion" , updateCopan)
                    return NextResponse.json(
                        { message: "Coupon updated successfully" },
                        { status: 200 }
                        );

    }
    catch(error:any){
        console.error(error);
        return NextResponse.json(
            { message: "Internal Server Error" },
            { status: 500 }
            );
    }

}