'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import NavBar from '@/app/components/NavBar';
import type { ProductData } from '@/app/model/productType';

interface ProductDetailClientProps {
  product: ProductData;
  promotions?: any; // keep your current type
  discountedVariants?: any;
  relatedProducts?: ProductData[]; // ✅ add this
}

export default function ProductDetailClient({
  product,
  promotions,
  discountedVariants,
  relatedProducts = [], // default empty array
}: ProductDetailClientProps) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [selectedImage, setSelectedImage] = useState(selectedVariant.images[0]);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const handleVariantChange = (variant: ProductData['variants'][0]) => {
    setSelectedVariant(variant);
    setSelectedImage(variant.images[0]);
    setSelectedSize(null);
  };

  return (
    <div className="min-h-screen bg-white">
      <NavBar />

      {/* PRODUCT SECTION */}
      <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-2 gap-12">
        
        {/* LEFT - IMAGE GALLERY */}
        <div className="flex flex-col-reverse lg:flex-row gap-4">
          
          {/* Thumbnails */}
          <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible">
            {product.variants.map((variant, idx) => (
              <button
                key={idx}
                onClick={() => handleVariantChange(variant)}
                className={`relative w-20 h-20 rounded-lg overflow-hidden border transition ${
                  selectedVariant.color === variant.color
                    ? 'border-black'
                    : 'border-gray-200'
                }`}
              >
                <Image
                  src={variant.image}
                  alt={variant.color}
                  fill
                  className="object-cover"
                />
              </button>
            ))}
          </div>

          {/* Main Image */}
          <div className="relative w-full aspect-square rounded-2xl overflow-hidden bg-gray-100">
            <Image
              src={selectedImage}
              alt={product.name}
              fill
              priority
              className="object-cover hover:scale-105 transition duration-500"
            />
          </div>
        </div>

        {/* RIGHT - PRODUCT INFO */}
        <div className="space-y-6 lg:sticky lg:top-24 self-start">
          
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              {product.name}
            </h1>
            <p className="text-gray-500 mt-2">{product.description}</p>
          </div>

          <p className="text-2xl font-bold">
            Rs. {selectedVariant.price.toLocaleString()}
          </p>

          {/* COLOR SELECTOR */}
          <div>
            <p className="text-sm font-medium mb-2">Colors</p>
            <div className="flex gap-3">
              {product.variants.map((variant, idx) => (
                <button
                  key={idx}
                  onClick={() => handleVariantChange(variant)}
                  className={`px-4 py-2 rounded-full border text-sm transition ${
                    selectedVariant.color === variant.color
                      ? 'bg-black text-white border-black'
                      : 'border-gray-300 hover:border-black'
                  }`}
                >
                  {variant.color}
                </button>
              ))}
            </div>
          </div>

          {/* SIZE SELECTOR */}
          <div>
            <p className="text-sm font-medium mb-2">Sizes</p>
            <div className="flex flex-wrap gap-3">
              {selectedVariant.sizes.map((sizeObj) => (
                <button
                  key={sizeObj.size}
                  disabled={sizeObj.stock === 0}
                  onClick={() => setSelectedSize(sizeObj.size)}
                  className={`px-4 py-2 rounded-lg border text-sm transition ${
                    sizeObj.stock === 0
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : selectedSize === sizeObj.size
                      ? 'bg-black text-white border-black'
                      : 'border-gray-300 hover:border-black'
                  }`}
                >
                  {sizeObj.size}
                </button>
              ))}
            </div>
          </div>

          {/* QUANTITY */}
          <div>
            <p className="text-sm font-medium mb-2">Quantity</p>
            <div className="flex items-center border rounded-lg w-fit">
              <button
                onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                className="px-4 py-2 hover:bg-gray-100"
              >
                -
              </button>
              <span className="px-6">{quantity}</span>
              <button
                onClick={() => setQuantity((prev) => prev + 1)}
                className="px-4 py-2 hover:bg-gray-100"
              >
                +
              </button>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button className="flex-1 bg-black text-white py-3 rounded-xl hover:opacity-90 transition">
              Add to Cart
            </button>
            <button className="flex-1 border border-black py-3 rounded-xl hover:bg-black hover:text-white transition">
              Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* RELATED PRODUCTS */}
      {/* RELATED PRODUCTS */}
      {Array.isArray(relatedProducts) && relatedProducts.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 pb-20">
          <h2 className="text-2xl font-semibold mb-6">You may also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {relatedProducts.map((item) => (
              <Link key={item._id} href={`/product/${item.slug || item._id}`} className="group">
                <div className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
                  <Image
                    src={item.variants[0].images[0]}
                    alt={item.name}
                    fill
                    className="object-cover group-hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="mt-3 space-y-1">
                  <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                  <p className="text-sm text-gray-500">
                    Rs. {item.variants[0].price.toLocaleString()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}