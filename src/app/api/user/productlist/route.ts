// File: /app/api/user/productlist/route.ts
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '../../../lib/dbconnect';
import Product from '../../../model/product';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '6');
    const sort = searchParams.get('sort') || '';
    const category = searchParams.get('category') || '';
    const search = searchParams.get('search')?.toLowerCase() || '';

    const filter: any = {};
    if (category) {
  filter.category = { $regex: new RegExp(`^${category}$`, 'i') }; 
}

    if (search) filter.name = { $regex: search, $options: 'i' };

    let sortQuery: any = {};
    switch (sort) {
      case 'lowToHigh':
        sortQuery = { 'variants.price': 1 };
        break;
      case 'highToLow':
        sortQuery = { 'variants.price': -1 };
        break;
      case 'featured':
        sortQuery = { isFeatured: -1 };
        break;
      case 'newToOld':
        sortQuery = { createdAt: -1 };
        break;
      case 'oldToNew':
        sortQuery = { createdAt: 1 };
        break;
      default:
        sortQuery = { createdAt: -1 };
    }

    const totalCount = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalCount / limit);

    const products = await Product.find(filter)
      .sort(sortQuery)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return NextResponse.json({ success: true, products, totalPages });
  } catch (error) {
    console.error('[GET PRODUCTS ERROR]', error);
    return NextResponse.json({ success: false, message: 'Internal server error' }, { status: 500 });
  }
}
