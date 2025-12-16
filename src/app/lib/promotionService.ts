// lib/promotionService.ts
import dbConnect from "./dbconnect";
import PromotionModel from "../model/PromotionSchema"; // adjust path
import { Promotion } from "../types/promotiontype"; // your TS interface

export async function getActivePromotions(): Promise<Promotion[]> {
  await dbConnect();
  const now = new Date();

  // ✅ Use .lean<PromotionType>() so TS knows the type
 
   const promotions = await PromotionModel.find({
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  }).lean(); 

  return promotions as unknown as Promotion[]; 
}
