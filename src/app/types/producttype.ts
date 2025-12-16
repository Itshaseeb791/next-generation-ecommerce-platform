interface Size {
  size: string;
  stock: number;
}

export interface Variant {
  color: string;
  totalStock: number;
  price: number;
  sizes: Size[];
  images: string[];
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  slug: string;
  variants: Variant[];
  category: string;
  createdAt: string;
  updatedAt: string;
  isFeatured: boolean;
}