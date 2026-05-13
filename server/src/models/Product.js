// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Mongoose, MongoDB.

import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    brand: { type: String, default: "Nike" },
    category: { type: String, default: "Sneakers" },
    description: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0 },
    rating: { type: Number, default: 4.7, min: 0, max: 5 },
    sizes: [{ type: Number }],
    tags: [{ type: String }],
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text", tags: "text" });

export const Product = mongoose.model("Product", productSchema);
