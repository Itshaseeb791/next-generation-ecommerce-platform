import mongoose from "mongoose";
import Product from "../model/product";


const MONGO_URI = process.env.MONGO_URL || "mongodb://127.0.0.1:27017/Ecomm";

// ─────────────────────────────────────────────
// HELPER: calculate totalStock from sizes
// ─────────────────────────────────────────────
const calcTotal = (sizes: { size: string; stock: number }[]): number =>
  sizes.reduce((sum, s) => sum + s.stock, 0);

// ─────────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────────
const products = [
  // ── 1. Men's T-Shirt ──────────────────────
  {
    name: "Core Line Trouser",
    description:
      "The Coreline Trouser features a wide-leg silhouette with sharp white contrast piping at the front, an elasticated waistband with inner drawcord, and side pockets for clean, everyday active style.",
    gender: "women",
    category: "Trouser",
       tags: [
      "trouser",           // category anchor — critical for related match
      "wide-leg",          // silhouette
      "contrast-piping",   // design detail
      "elasticated-waistband",
      "drawcord",
      "side-pockets",
      "women",             // gender anchor
      "casual",
      "active",
      "cotton",
    ],
    slug: "classic-cotton-t-shirt-men",
    isActive: true,
    isFeatured: true,
    variants: [
      {
        color: "Navy",
        price: 4600,
        images: [
          "https://gymarmour.co/cdn/shop/files/13_e400774d-5c17-4632-899f-7e29800ff166.jpg?v=1775556805&width=1000",
          "https://gymarmour.co/cdn/shop/files/14_ad8f6ae6-4389-4c0a-a973-17f93622da08.jpg?v=1775556805&width=1000",
          "https://gymarmour.co/cdn/shop/files/16_8e5d8e2b-5f7b-49b5-b660-c2c377dc8e9f.jpg?v=1775556660&width=800",
          "https://gymarmour.co/cdn/shop/files/14_ad8f6ae6-4389-4c0a-a973-17f93622da08.jpg?v=1775556805&width=1000",
          "https://gymarmour.co/cdn/shop/files/15_28023e4a-fd93-4c7b-8409-1bceace8a857.jpg?v=1775556805&width=1000",
        ],
        sizes: [
          { size: "S", stock: 20 },
          { size: "M", stock: 35 },
          { size: "L", stock: 30 },
          { size: "XL", stock: 15 },
        ],
        get totalStock() {
          return calcTotal(this.sizes);
        },
      },
      {
        color: "Black",
        price: 4600,
        images: [
          "https://gymarmour.co/cdn/shop/files/17_8e5d8e2b-5f7b-49b5-b660-c2c377dc8e9f.jpg?v=1775556660&width=800",
          "https://gymarmour.co/cdn/shop/files/18_8e5d8e2b-5f7b-49b5-b660-c2c377dc8e9f.jpg?v=1775556660&width=800",
        ],
        sizes: [
          { size: "S", stock: 18 },
          { size: "M", stock: 40 },
          { size: "L", stock: 25 },
          { size: "XL", stock: 12 },
        ],
        get totalStock() {
          return calcTotal(this.sizes);
        },
      },
    ],
  },

  // ── 2. Women's Slim Jeans ─────────────────
  {
    name: "Powerline Trousers",
    description:
      "Elevate your everyday style with these trousers, crafted from lightweight micro fabric for optimal comfort and breathability. Designed with a relaxed silhouette, the trousers feature contrast panels along the front and back, adding a dynamic, sporty edge. The elasticated waistband ensures a secure and adjustable fit, making them ideal for both casual wear and active lifestyles.",
    gender: "men",
    category: "Trousers",
        tags: [
      "trouser",         
      "relaxed-fit",
      "contrast-panels",
      "micro-fabric",
      "lightweight",
      "breathable",
      "elasticated-waistband",
      "men",
      "active",
      "sporty",
      "casual",
    ],
    slug: "slim-fit-stretch-jeans-women",
    isActive: true,
    isFeatured: false,
    variants: [
      {
        color: "Navy",
        price: 5050,
        images: [
          "https://gymarmour.co/cdn/shop/files/DSC09760_6390763c-21ae-4357-a998-54b6adf06b13.jpg?v=1753520900&width=1400",
          "https://gymarmour.co/cdn/shop/files/DSC09769_99fd0ebd-4e0f-4c4c-b983-aea7d2690425.jpg?v=1753520900&width=1400",
          "https://gymarmour.co/cdn/shop/files/DSC09767_a8193d06-db07-45d1-b820-2ec663987c35.jpg?v=1753520900&width=1400",
          "https://gymarmour.co/cdn/shop/files/DSC09790_ea049bc0-4b34-4a3a-ad0e-d86d0924bc07.jpg?v=1753520850&width=1400",
          "https://gymarmour.co/cdn/shop/files/DSC09772.jpg?v=1753520900&width=1400"

        ],
        sizes: [
          { size: "28", stock: 10 },
          { size: "30", stock: 15 },
          { size: "32", stock: 12 },
          { size: "34", stock: 8 },
        ],
        get totalStock() {
          return calcTotal(this.sizes);
        },
      },
    ]
  },

  // ── 3. Unisex Hoodie ──────────────────────
  {
    name: "Prime Polo Shirt",
    description:
      "This paddle tennis polo blends sport and style with a classic collar design and performance-driven details. Featuring contrast side panels with double stitching and a bold text print on the front, it's built for confident movement on the court.",
    gender: "men",
    category: "Shirt",
        tags: [
      "polo",              // category anchor
      "shirt",
      "collar",
      "button-placket",
      "contrast-panels",
      "performance",
      "sport",
      "tennis",
      "paddle-tennis",
      "men",
      "regular-fit",
    ],
    slug: "essential-pullover-hoodie-unisex",
    isActive: true,
    isFeatured: true,
    variants: [
      {
        color: "Charcoal Grey",
        price: 44.99,
        images: [
          "https://gymarmour.co/cdn/shop/files/DSC04520_79cd87b3-e6dd-45df-8836-8450eaa49a53.jpg?v=1757315222&width=1400",
          "https://gymarmour.co/cdn/shop/files/DSC04527.jpg?v=1757315327&width=1400",
          "https://gymarmour.co/cdn/shop/files/DSC04526_fff5903d-ae4e-458e-8ac4-2cec34121ae4.jpg?v=1757315327&width=1400",
          "https://gymarmour.co/cdn/shop/files/DSC04540_d6aa99b0-1fd6-4415-8e37-903eb2b6477f.jpg?v=1757315327&width=1400",
          "https://gymarmour.co/cdn/shop/files/DSC04525_c7d3cd83-e55e-4eca-b290-5cd3801cea47.jpg?v=1757315327&width=1400",
          "https://gymarmour.co/cdn/shop/files/DSC04523_b41c49cb-3c85-4479-9f9b-90a08bb94116.jpg?v=1757315327&width=1400"

        ],
        sizes: [
          { size: "XS", stock: 5 },
          { size: "S", stock: 15 },
          { size: "M", stock: 25 },
          { size: "L", stock: 20 },
          { size: "XL", stock: 10 },
          { size: "XXL", stock: 5 },
        ],
        get totalStock() {
          return calcTotal(this.sizes);
        },
      },
    ],
  },

  // ── 4. Men's Chino Pants ──────────────────
  {
    name: "Pro Tennis T-Shirt",
    description:
      "This paddle tennis polo blends sport and style with a classic collar design and performance-driven details. Featuring contrast side panels with double stitching and a bold text print on the front, it's built for confident movement on the court. Key features: collar with button placket, contrast panel, text print, regular fit. Composition: Polyester 100%.",
    gender: "men",
    category: "T-Shirts",
        tags: [
      "t-shirt",           // category anchor
      "tennis",
      "polo",
      "sportswear",
      "breathable",
      "regular-fit",
      "polyester",
      "contrast-panels",
      "performance",
      "men",
      "court",
    ],
    slug: "pro-tennis-t-shirt-black-grey",
    isActive: true,
    isFeatured: false,
    variants: [
      {
        color: "Black-Grey",
        price: 3150,
        totalStock: calcTotal([
          { size: "XS", stock: 10 },
          { size: "S",  stock: 20 },
          { size: "M",  stock: 25 },
          { size: "L",  stock: 20 },
          { size: "XL", stock: 15 },
          { size: "XXL",stock: 10 },
        ]),
        sizes: [
          { size: "XS",  stock: 10 },
          { size: "S",   stock: 20 },
          { size: "M",   stock: 25 },
          { size: "L",   stock: 20 },
          { size: "XL",  stock: 15 },
          { size: "XXL", stock: 10 },
        ],
        images: [
          "https://gymarmour.co/cdn/shop/files/DSC05641_c021e7f3-2c9a-4666-9cc9-2544c8de470b.jpg?v=1755847641&width=1200",
          "https://gymarmour.co/cdn/shop/files/DSC05650_dd99d91f-0306-4b76-8d0b-1a766d058bc4.jpg?v=1755847641&width=1200",
          "https://gymarmour.co/cdn/shop/files/DSC05643.jpg?v=1755847641&width=1200",
          "https://gymarmour.co/cdn/shop/files/DSC05679.jpg?v=1755847641&width=1200",
          "https://gymarmour.co/cdn/shop/files/DSC05659_99b12c7f-16d4-4617-8216-161a587c4104.jpg?v=1755847640&width=1200",
          "https://gymarmour.co/cdn/shop/files/DSC05660_cc66ed4b-2f52-46c9-9f2a-8d8eeb9efd0a.jpg?v=1755847640&width=1200",
        ],
      },
    ],
  },
  {
    name: "Bounce & Play Apparel Trouser",
    description:
      "Bounce & Play Trousers are designed to offer both comfort and style. Made from soft fleece fabric, these trousers provide warmth and a snug fit for all-day comfort. Featuring side pockets for practicality and a print on the right side, these trousers are perfect for active days. The woven label on the back adds a brand-inspired finishing detail, making them a versatile piece in any young wardrobe. Key features: regular fit, side pockets, elasticated waistband with drawcord, screen print on right leg, woven label on back. Composition: 80% Cotton, 20% Polyester.",
    gender: "unisex",
    category: "Trousers",
        tags: [
      "trouser",           // category anchor
      "fleece",
      "kids",
      "boys",
      "regular-fit",
      "cotton",
      "active",
      "elasticated-waistband",
      "drawcord",
      "side-pockets",
      "screen-print",
    ],
    slug: "bounce-play-apparel-trouser-black",
    isActive: true,
    isFeatured: false,
    variants: [
      {
        color: "Black",
        price: 3150,
        totalStock: calcTotal([
          { size: "7-8",  stock: 15 },
          { size: "9-10", stock: 20 },
          { size: "11-12",stock: 20 },
          { size: "13-14",stock: 15 },
          { size: "15-16",stock: 10 },
        ]),
        sizes: [
          { size: "7-8",  stock: 15 },
          { size: "9-10", stock: 20 },
          { size: "11-12",stock: 20 },
          { size: "13-14",stock: 15 },
          { size: "15-16",stock: 10 },
        ],
        images: [
          "https://gymarmour.co/cdn/shop/files/DSC03366_197ca2bb-bd48-4262-b7e2-f50f26319190.jpg?v=1747034434&width=1200",
          "https://gymarmour.co/cdn/shop/files/DSC03335.jpg?v=1747034434&width=1200",
          "https://gymarmour.co/cdn/shop/files/DSC03358.jpg?v=1747034434&width=1200",
          "https://gymarmour.co/cdn/shop/files/DSC03368.jpg?v=1747034434&width=1200",
        ],
      },
    ],
  },
  {
    name: "Bounce & Play Apparel Top",
    description:
      "Bounce & Play Fleece Pullover is a cozy and stylish essential for your kid's wardrobe. Crafted from soft fleece, it provides all-day comfort and warmth. The pullover features a bold print on the back and right sleeve, making it a fun and trendy choice for active kids. Perfect for casual days at school, weekend outings, or lounging at home. Key features: hood, regular fit, pocket on front, screen print on right sleeve and back, rib cuffs and hem. Composition: 80% Cotton, 20% Polyester.",
    gender: "unisex",
    category: "Hoodies",
        tags: [
      "hoodie",            // category anchor
      "fleece",
      "kids",
      "boys",
      "regular-fit",
      "pullover",
      "cotton",
      "active",
      "hood",
      "rib-cuffs",
      "screen-print",
    ],

    slug: "bounce-play-apparel-top-black",
    isActive: true,
    isFeatured: false,
    variants: [
      {
        color: "Black",
        price: 3075,
        totalStock: calcTotal([
          { size: "7-8",  stock: 15 },
          { size: "9-10", stock: 20 },
          { size: "11-12",stock: 20 },
          { size: "13-14",stock: 15 },
          { size: "15-16",stock: 0  }, // disabled/out of stock on Shopify
        ]),
        sizes: [
          { size: "7-8",  stock: 15 },
          { size: "9-10", stock: 20 },
          { size: "11-12",stock: 20 },
          { size: "13-14",stock: 15 },
          { size: "15-16",stock: 0  },
        ],
        images: [
          "https://gymarmour.co/cdn/shop/files/DSC03319.jpg?v=1747034435&width=1200",
          "https://gymarmour.co/cdn/shop/files/3750_1f6cc7d7-ed8f-4102-b86a-7ab48a5c1fcf.jpg?v=1747034435&width=1200",
          "https://gymarmour.co/cdn/shop/files/DSC03313_c91b2c0b-7861-40f0-8a32-4d3507bfb6a4.jpg?v=1747034435&width=1200",
          "https://gymarmour.co/cdn/shop/files/DSC03321.jpg?v=1747034436&width=1200",
          "https://gymarmour.co/cdn/shop/files/DSC03323.jpg?v=1747034436&width=1200",
        ],
      },
    ],
  },
  {
  name: "Sweat Club Oversized Hoodie",
  description:
    "This oversized fleece hoodie, featuring a finely composed bold print on both the front and back, is designed for those who seek comfort and style. With dropped shoulders and a cozy hood, it offers a relaxed fit perfect for post-gym cool-downs or casual wear, keeping you warm and effortlessly stylish. Key features: screen printing on front and back, oversized fit, pullover hoodie. Composition: 80% Cotton, 20% Polyester.",
  gender: "women" ,
  category: "Hoodies",
      tags: [
      "hoodie",            // category anchor
      "oversized",
      "fleece",
      "pullover",
      "cotton",
      "women",
      "casual",
      "dropped-shoulders",
      "screen-print",
      "post-gym",
      "streetwear",
    ],
  slug: "sweat-club-oversized-hoodie-beige",
  isActive: true,
  isFeatured: false,
  variants: [
    {
      color: "Beige",
      price: 3430,
      totalStock: calcTotal([
        { size: "XS",  stock: 0  }, // disabled on Shopify
        { size: "S",   stock: 20 },
        { size: "M",   stock: 25 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  }, // disabled on Shopify
      ]),
      sizes: [
        { size: "XS",  stock: 0  },
        { size: "S",   stock: 20 },
        { size: "M",   stock: 25 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  },
      ],
      images: [
        "https://gymarmour.co/cdn/shop/files/DSC09321_946ae59f-c716-4f92-99e8-0216de6854b1.jpg?v=1750157764&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC09308.jpg?v=1750157764&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC09312_13990d9e-abfd-4159-a45a-f1b66e54714c.jpg?v=1750157764&width=1200",
      ],
    },
  ],
},
{
  name: "Essential Active Regular Hoodie",
  description:
    "The Essential Active Regular Hoodie offers a classic waist-length fit with durable fleece construction. Featuring a welt pocket for sleek storage, it's designed for all-day comfort. The front showcases a minimalist logo, blending style with performance for your active lifestyle. Key features: logo print on front, regular fit, slight drop shoulder, waist length. Composition: 80% Cotton, 20% Polyester.",
  gender: "women",
  category: "Hoodies",
      tags: [
      "hoodie",            // category anchor
      "fleece",
      "regular-fit",
      "women",
      "cotton",
      "logo",
      "active",
      "waist-length",
      "drop-shoulder",
      "welt-pocket",
      "minimalist",
    ],
  slug: "essential-active-regular-hoodie-maroon",
  isActive: true,
  isFeatured: false,
  variants: [
    {
      color: "Maroon",
      price: 3255,
      totalStock: calcTotal([
        { size: "XS",  stock: 15 },
        { size: "S",   stock: 20 },
        { size: "M",   stock: 25 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  }, // disabled on Shopify
      ]),
      sizes: [
        { size: "XS",  stock: 15 },
        { size: "S",   stock: 20 },
        { size: "M",   stock: 25 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  },
      ],
      images: [
        "https://gymarmour.co/cdn/shop/files/DSC00146.jpg?v=1750158100&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC00163.jpg?v=1750158100&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC00150.jpg?v=1750158100&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC00197.jpg?v=1750158100&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC00180_2c12319d-f97b-47be-bd40-1e35f130cbb9.jpg?v=1750158100&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC00184.jpg?v=1750158100&width=1200",
      ],
    },
  ],
},
{
  name: "Dreamchaser Easah T-Shirt",
  description:
    "Where culture meets comfort. This relaxed-fit tee features a standout cultural graphic on the back and clean GymArmour branding at the front, all wrapped in a soft crew-neck design perfect for daily wear. Key features: relaxed fit for all-day comfort, short sleeves, bold graphic at back, crew neckline, logo branding at front, soft breathable fabric. Composition: Polyester 100%.",
  gender: "men",
  category: "T-Shirts",
      tags: [
      "t-shirt",           // category anchor
      "oversized",
      "graphic",
      "polyester",
      "crew-neck",
      "casual",
      "cultural",
      "relaxed-fit",
      "short-sleeve",
      "men",
      "streetwear",
    ],
  slug: "core-essa-t-shirt-black",
  isActive: true,
  isFeatured: false,
  variants: [
    {
      color: "Black",
      price: 3960,
      totalStock: calcTotal([
        { size: "XS",  stock: 0  }, // disabled on Shopify (pre-order, out of stock)
        { size: "S",   stock: 20 },
        { size: "M",   stock: 25 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  }, // disabled on Shopify
      ]),
      sizes: [
        { size: "XS",  stock: 0  },
        { size: "S",   stock: 20 },
        { size: "M",   stock: 25 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  },
      ],
      images: [
        "https://gymarmour.co/cdn/shop/files/IMG-20251118-WA0013.jpg?v=1763801856&width=1200",
        "https://gymarmour.co/cdn/shop/files/IMG-20251118-WA0019.jpg?v=1763801856&width=1200",
        "https://gymarmour.co/cdn/shop/files/IMG-20251118-WA0017.jpg?v=1763801856&width=1200",
        "https://gymarmour.co/cdn/shop/files/IMG-20251118-WA0020.jpg?v=1763479134&width=1200",
        "https://gymarmour.co/cdn/shop/files/IMG-20251118-WA0022.jpg?v=1763479134&width=1200",
      ],
    },
  ],
},
{
  name: "Prism Revival Tee",
  description:
    "Make a fearless statement with the Prism Revival Tee — an oversized tee that fuses bold floral patterns with street-style energy. Designed in breathable mesh with advanced printing, it features striking graphics, layered text details, and vibrant contrasts that refuse to go unnoticed. The relaxed oversized fit ensures all-day comfort while elevating your streetwear game. Key features: oversized fit, crew neck, regular length, mesh fabric for breathability. Composition: Polyester 98%, Spandex 2%.",
  gender: "men",
  category: "T-Shirts",
      tags: [
      "t-shirt",           // category anchor
      "oversized",
      "graphic",
      "mesh",
      "streetwear",
      "floral",
      "crew-neck",
      "polyester",
      "relaxed-fit",
      "bold-print",
      "men",
    ],
  slug: "prism-revival-tee",
  isActive: true,
  isFeatured: false,
  variants: [
    {
      color: "Black",
      price: 3750,
      totalStock: calcTotal([
        { size: "XS",  stock: 0  }, // disabled on Shopify
        { size: "S",   stock: 20 },
        { size: "M",   stock: 25 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  }, // disabled on Shopify
      ]),
      sizes: [
        { size: "XS",  stock: 0  },
        { size: "S",   stock: 20 },
        { size: "M",   stock: 25 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  },
      ],
      images: [
        "https://gymarmour.co/cdn/shop/files/3_db2426fa-a614-430d-a0d2-e043d43a30f3.jpg?v=1759386905&width=1200",
        "https://gymarmour.co/cdn/shop/files/4_9a14c97c-fcc6-4583-8187-83075ced1e20.jpg?v=1759386905&width=1200",
      ],
    },
  ],
},
{
  name: "Overjoyed Tee",
  description:
    "Take your sporty streetwear style to the next level with the Overjoyed Tee, designed for both comfort and style. This oversized unisex tee offers a relaxed fit for effortless movement, making it perfect for active days or laid-back outings. Featuring a bold spray-effect graphic, it brings an energetic and uplifting vibe to your look. With a classic crew neck and short sleeves, this tee blends modern street aesthetics with everyday versatility. Key features: crew neck, oversized fit, short sleeves, double-stitched hem for durability, soft breathable fabric. Composition: Cotton 100%.",
  gender: "unisex",
  category: "T-Shirts",
      tags: [
      "t-shirt",           // category anchor
      "oversized",
      "graphic",
      "cotton",
      "unisex",
      "crew-neck",
      "streetwear",
      "spray-print",
      "short-sleeve",
      "casual",
      "double-stitched",
    ],
  slug: "overjoyed-tee-black",
  isActive: true,
  isFeatured: false,
  variants: [
    {
      color: "Black",
      price: 3600,
      totalStock: calcTotal([
        { size: "XS",  stock: 0  }, // disabled on Shopify
        { size: "S",   stock: 0  }, // disabled on Shopify
        { size: "M",   stock: 0  }, // disabled on Shopify
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  }, // disabled on Shopify
      ]),
      sizes: [
        { size: "XS",  stock: 0  },
        { size: "S",   stock: 0  },
        { size: "M",   stock: 0  },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  },
      ],
      images: [
        "https://gymarmour.co/cdn/shop/files/DSC08726_copy.jpg?v=1750156988&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08598_8c326ba3-eaaa-4d84-bd28-8f412fac32e2.jpg?v=1750156988&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08674_d6be2e35-bd06-4b5d-8b68-9daabed1ab23.jpg?v=1750156988&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08606_681403f8-5f4f-4478-8468-a8a730cb463b.jpg?v=1750156988&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08616.jpg?v=1750156988&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08676_fb0e3d47-f9d3-4d21-b342-a944d8465604.jpg?v=1750156988&width=1200",
      ],
    },
  ],
},
{
  name: "Overspray T-Shirt",
  description:
    "Make a bold statement with the Overspray Tee, where sporty energy meets street-style edge. Designed in an oversized unisex fit, this tee offers a relaxed silhouette for all-day comfort and effortless movement. Its dynamic print design adds a striking, urban-inspired touch, bringing a fresh and energetic vibe to your wardrobe. Finished with a classic crew neck and short sleeves, the Overspray Tee is the perfect fusion of comfort and style. Key features: crew neck, oversized fit, short sleeves, double-stitched hem, soft breathable fabric. Composition: Polyester 87%, Spandex 13%.",
  gender: "unisex",
  category: "T-Shirts",
      tags: [
      "t-shirt",           // category anchor
      "oversized",
      "graphic",
      "unisex",
      "crew-neck",
      "streetwear",
      "spandex",
      "dynamic-print",
      "short-sleeve",
      "urban",
      "casual",
    ],
  slug: "overspray-t-shirt",
  isActive: true,
  isFeatured: false,
  variants: [
    {
      color: "Black with Neon Green",
      price: 3600,
      totalStock: calcTotal([
        { size: "XS",  stock: 10 },
        { size: "S",   stock: 15 },
        { size: "M",   stock: 0  }, // disabled on Shopify
        { size: "L",   stock: 0  }, // disabled on Shopify
        { size: "XL",  stock: 0  }, // disabled on Shopify
        { size: "XXL", stock: 0  }, // disabled on Shopify
      ]),
      sizes: [
        { size: "XS",  stock: 10 },
        { size: "S",   stock: 15 },
        { size: "M",   stock: 0  },
        { size: "L",   stock: 0  },
        { size: "XL",  stock: 0  },
        { size: "XXL", stock: 0  },
      ],
      images: [
        "https://gymarmour.co/cdn/shop/files/DSC08820_9eaa6dd2-d298-444f-a882-c1f408f0430b.jpg?v=1750156940&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08750.jpg?v=1750156940&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08849_9b4d66b4-a7fc-4b41-a901-fbde4f13442d.jpg?v=1750156940&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08757_b1b17b1e-b2d1-4141-be0e-b7ee95ee18d8.jpg?v=1750156940&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08768_4560ed77-1cba-4880-99bf-da11095fa772.jpg?v=1750156941&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08851_f1579963-8bea-4c12-a929-621ac0a12ccf.jpg?v=1750156941&width=1200",
      ],
    },
  ],
},
{
  name: "Crew Jersey",
  description:
    "This oversized unisex shirt blends comfort and style with a modern, sporty vibe. Made from breathable net fabric, it features a classic crew neck and drop-shoulder short sleeves for a relaxed silhouette. A bold 'PowerCrew' print at the front and '21' print at the back add statement details, enhancing the shirt's edgy appeal. A woven tag above the hem provides a subtle finishing touch, making this shirt a versatile addition to any casual or streetwear wardrobe. Key features: oversized fit, crew neck, net fabric for breathability, drop-shoulder short sleeves. Composition: Polyester 100%.",
  gender: "unisex",
  category: "T-Shirts",
      tags: [
      "t-shirt",           // category anchor
      "jersey",
      "oversized",
      "graphic",
      "unisex",
      "crew-neck",
      "net-fabric",
      "streetwear",
      "polyester",
      "drop-shoulder",
      "breathable",
    ],
  slug: "crew-jersey-navy",
  isActive: true,
  isFeatured: false,
  variants: [
    {
      color: "Navy",
      price: 4140,
      totalStock: calcTotal([
        { size: "XS",  stock: 10 },
        { size: "S",   stock: 15 },
        { size: "M",   stock: 20 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  }, // disabled on Shopify
      ]),
      sizes: [
        { size: "XS",  stock: 10 },
        { size: "S",   stock: 15 },
        { size: "M",   stock: 20 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  },
      ],
      images: [
        "https://gymarmour.co/cdn/shop/files/DSC03658.jpg?v=1750157161&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC03617.jpg?v=1750157161&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC03695.jpg?v=1750157162&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC03642_321ef919-6ba9-40ba-b6b8-48b06f423b70.jpg?v=1750157162&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC03701_6092370d-0b23-414a-9a83-d87ebb2bba5d.jpg?v=1750157162&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC03712_d47313fd-7a40-4434-ad4c-72ee6896b7e5.jpg?v=1750157162&width=1200",
      ],
    },
  ],
},
{
  name: "Rush Fit Top",
  description:
    "The Rush Fit Top delivers a sleek slim fit with full sleeves and a stylized rounded V-neck for a refined, athletic look. Designed for performance and comfort, it supports movement while maintaining a flattering, streamlined silhouette. Branding on back. Composition: Cotton 95%, Lycra 5%.",
  gender: "women",
  category: "Tops",
      tags: [
      "top",               // category anchor
      "slim-fit",
      "full-sleeve",
      "v-neck",
      "cotton",
      "women",
      "athletic",
      "lycra",
      "performance",
      "fitted",
      "gym",
    ],
  slug: "rush-fit-top-green",
  isActive: true,
  isFeatured: false,
  variants: [
    {
      color: "Green",
      price: 3600,
      totalStock: calcTotal([
        { size: "XS",  stock: 0  }, // disabled on Shopify
        { size: "S",   stock: 15 },
        { size: "M",   stock: 20 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  }, // disabled on Shopify
      ]),
      sizes: [
        { size: "XS",  stock: 0  },
        { size: "S",   stock: 15 },
        { size: "M",   stock: 20 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 0  },
      ],
      images: [
        "https://gymarmour.co/cdn/shop/files/DSC08389_9b719c00-3275-4025-ba85-bb4b27a8d0cd.jpg?v=1770799095&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08398_31916a31-b21b-46c8-81a2-f0f4a515ae32.jpg?v=1770799095&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08395_eed681fd-7d2a-4cab-b9ca-09b0a48e0c3c.jpg?v=1770799095&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08420_88902ca0-caba-46a1-b217-d40c56f785c3.jpg?v=1770799095&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08405.jpg?v=1770799095&width=1200",
        "https://gymarmour.co/cdn/shop/files/DSC08401_760ebe84-1a78-4ad2-93b8-a62e1aae6a55.jpg?v=1770799067&width=1200",
      ],
    },
  ],
},
{
  name: "Competition RP T-Shirt",
  description:
    "The Competition RP T-Shirt is built for performance with breathable Dri-Fit fabric and a sleek slim fit. Featuring side and back panels with bold printed detailing, it offers dynamic movement and style built for competition-level training. Branding at front and back. Composition: Polyester 89%, Spandex 13%.",
  gender: "men",
  category: "T-Shirts",
      tags: [
      "t-shirt",           // category anchor
      "slim-fit",
      "dri-fit",
      "performance",
      "competition",
      "men",
      "panels",
      "polyester",
      "spandex",
      "training",
      "breathable",
    ],
  slug: "competition-rp-t-shirtimperial-blue",
  isActive: true,
  isFeatured: false,
  variants: [
    {
      color: "Imperial Blue",
      price: 3600,
      totalStock: calcTotal([
        { size: "XS",  stock: 0  }, // disabled on Shopify
        { size: "S",   stock: 15 },
        { size: "M",   stock: 20 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 10 },
      ]),
      sizes: [
        { size: "XS",  stock: 0  },
        { size: "S",   stock: 15 },
        { size: "M",   stock: 20 },
        { size: "L",   stock: 20 },
        { size: "XL",  stock: 15 },
        { size: "XXL", stock: 10 },
      ],
      images: [
        "https://gymarmour.co/cdn/shop/files/28_5542c329-dfed-48f9-879d-52baa709dd7a.jpg?v=1775654773&width=1200",
        "https://gymarmour.co/cdn/shop/files/30_9ecaa531-82dc-4429-b9e2-aea41f2d50cf.jpg?v=1775654773&width=1200",
        "https://gymarmour.co/cdn/shop/files/29_da9422d5-56f5-422b-bd89-2dcf54083fdb.jpg?v=1775654773&width=1200",
        "https://gymarmour.co/cdn/shop/files/32_cee55c64-2aa4-4394-b530-7e2d0ccb10fb.jpg?v=1775654773&width=1200",
        "https://gymarmour.co/cdn/shop/files/31_711a050a-a853-4ba4-b646-ad3380ed8d36.jpg?v=1775654773&width=686",
      ],
    },
  ],
},

];

// ─────────────────────────────────────────────
// SEED FUNCTION
// ─────────────────────────────────────────────
async function seedProducts() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB");

    const resolvedProducts = products.map((product) => ({
      ...product,
      variants: product.variants.map((variant) => ({
        color: variant.color,
        price: variant.price,
        images: variant.images,
        sizes: variant.sizes,
        totalStock: calcTotal(variant.sizes),
      })),
    }));

    // 1️⃣ Delete first
    const { deletedCount } = await Product.deleteMany({});
    console.log(`🗑️  Cleared ${deletedCount} existing products`);

    // 2️⃣ Then seed
    const inserted = await Product.insertMany(resolvedProducts, {
      ordered: true, // stop on first error so you know exactly which product failed
    });
    console.log(`🌱 Seeded ${inserted.length} products successfully`);

    inserted.forEach((p) =>
      console.log(`   → [${p.gender}] ${p.name} (slug: ${p.slug})`)
    );
  } catch (err : any) {
    console.error("❌ Seed failed:", err.message);
    process.exit(1); // non-zero exit so CI/scripts know it failed
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

seedProducts();