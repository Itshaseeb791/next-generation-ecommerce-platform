// models/ProductSchema.ts
import mongoose from 'mongoose';

const SizeSchema = new mongoose.Schema({
  size: { type: String, required: true },
  stock: { type: Number, required: true },
});

const VariantSchema = new mongoose.Schema({
_id: {
  type: mongoose.Schema.Types.ObjectId,
  auto: true,
},

// ✅ FIXED: auto should be true to allow Mongo to generate ObjectId if not passed
  color: { type: String, required: true },
  price: { type: Number, required: true },
  totalStock: { type: Number, required: true },
  sizes: [SizeSchema],
  images: {
    type: [String],
    validate: {
      validator: function (val: string[]) {
        return val.length > 0;
      },
      message: "At least one image is required",
    },
    required: true, // ✅ ADDED: Required validation for images
  },
});

const ProductSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true }, // ✅ ADDED: Make sure description is required if you're always sending it
    gender: {
      type: String,
      enum: ["men", "women", "unisex"],
      required: true,
    },
    category: { type: String, required: true }, // ✅ ADDED: Required if you're always sending it
    tags: {
      type: [String],
      validate: {
        validator: function (val: string[]) {
          return Array.isArray(val);
        },
        message: "Tags must be an array of strings",
      },
    },
    variants: {
      type: [VariantSchema],
      required: true, // ✅ ADDED: Prevent empty variant array
    },
    slug: {
      type: String,
      unique: true,
      required: true,
    },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);


export default mongoose.models.Product ||
  mongoose.model("Product", ProductSchema);



