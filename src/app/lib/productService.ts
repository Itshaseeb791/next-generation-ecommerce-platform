// lib/productService.ts
import dbConnect from './dbconnect';
import Product from '../model/productSchema';
import type { ProductData } from '../model/productType';
import mongoose from 'mongoose';

export const getProductBySlug = async (slug: string): Promise<ProductData | null> => {
  await dbConnect();

 const product = await Product.findOne({ slug }).lean<ProductData>();

  if (!product) return null;

  
  const newProduct:ProductData=
  {
    _id: product._id.toString(),
    name: product.name,
    slug: product.slug,
    description: product.description,
    category: product.category,
    gender: product.gender,
    tags: product.tags || [],
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    variants: (product.variants || []).map((variant: any) => ({
      _id: variant._id?.toString(),
      color: variant.color,
      price: variant.price,
      totalStock: variant.totalStock,
      images: variant.images || [],
      sizes: (variant.sizes || []).map((size: any) => ({
        size: size.size,
        stock: size.stock,
      })),
    })),
  };
    console.log(newProduct)
  return newProduct;

};

type AggregatedProduct = Omit<ProductData, "_id"> & {
  _id: any;
  matchedTagsCount: number;
};

export const getRelatedProducts = async (
  tags: string[],
  excludeProductId: string
): Promise<ProductData[]> => {
  await dbConnect();

  if (!tags?.length) return [];

  const excludeObjectId = new mongoose.Types.ObjectId(excludeProductId);

  const products = await Product.aggregate<AggregatedProduct>([
    {
      $match: {
        _id: { $ne: excludeObjectId },
        tags: { $in: tags },
        isActive: true,
      },
    },
    {
      $addFields: {
        matchedTagsCount: {
          $size: {
            $setIntersection: ["$tags", tags],
          },
        },
      },
    },
    {
      $sort: { matchedTagsCount: -1 },
    },
    {
      $limit: 5,
    },
  ]);

  return products.map((product) => ({
    _id: product._id.toString(),
    name: product.name,
    slug: product.slug,
    description: product.description,
    category: product.category,
    gender: product.gender,
    tags: product.tags ?? [],
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    variants: product.variants?.map((variant) => ({
      _id: variant._id.toString(),
      color: variant.color,
      price: variant.price,
      totalStock: variant.totalStock,
      images: variant.images ?? [],
      sizes: variant.sizes?.map((size) => ({
        size: size.size,
        stock: size.stock,
        _id: size._id?.toString(),
      })) ?? [],
    })) ?? [],
  }));
};