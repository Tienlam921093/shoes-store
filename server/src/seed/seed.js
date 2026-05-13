// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Mongoose, MongoDB, bcryptjs seeding through models.

import crypto from "node:crypto";
import dotenv from "dotenv";
import { connectDatabase } from "../config/database.js";
import { Product } from "../models/Product.js";
import { User } from "../models/User.js";

dotenv.config();

const products = [
  {
    name: "Nike Air Max",
    slug: "nike-air-max",
    description: "Cushioned lifestyle sneaker inspired by the original legacy catalog.",
    image: "/legacy-img/img1.png",
    price: 1000,
    stock: 10,
    sizes: [39, 40, 41, 42, 43],
    tags: ["daily", "air-max", "streetwear"],
  },
  {
    name: "Nike Air Force",
    slug: "nike-air-force",
    description: "Clean everyday sneaker with a classic low profile and durable build.",
    image: "/legacy-img/img2.png",
    price: 1500,
    stock: 20,
    sizes: [38, 39, 40, 41, 42, 43, 44],
    tags: ["classic", "streetwear"],
  },
  {
    name: "Nike Jordan",
    slug: "nike-jordan",
    description: "Iconic basketball-inspired sneaker with premium panels.",
    image: "/legacy-img/img3.png",
    price: 2000,
    stock: 30,
    category: "Basketball",
    sizes: [40, 41, 42, 43, 44],
    tags: ["jordan", "basketball"],
  },
  {
    name: "Nike Blazer",
    slug: "nike-blazer",
    description: "Vintage court sneaker with a sharp profile for casual outfits.",
    image: "/legacy-img/img4.png",
    price: 2500,
    stock: 40,
    sizes: [39, 40, 41, 42, 43],
    tags: ["retro", "court"],
  },
  {
    name: "Nike Dunk",
    slug: "nike-dunk",
    description: "Classic low-top silhouette for streetwear rotation.",
    image: "/legacy-img/img5.png",
    price: 3000,
    stock: 50,
    sizes: [38, 39, 40, 41, 42, 43, 44],
    tags: ["dunk", "streetwear"],
  },
  {
    name: "Nike React",
    slug: "nike-react",
    description: "Lightweight running shoe with soft React-inspired cushioning.",
    image: "/legacy-img/img6.png",
    price: 3500,
    stock: 60,
    category: "Running",
    sizes: [39, 40, 41, 42, 43, 44],
    tags: ["running", "react"],
  },
  {
    name: "Nike Cortez",
    slug: "nike-cortez",
    description: "Heritage runner with a clean low-cut profile.",
    image: "/legacy-img/img7.png",
    price: 2000,
    stock: 15,
    sizes: [38, 39, 40, 41, 42],
    tags: ["heritage", "runner"],
  },
  {
    name: "Nike P-6000",
    slug: "nike-p-6000",
    description: "Layered running-inspired sneaker with bold streetwear energy.",
    image: "/legacy-img/img8.png",
    price: 5000,
    stock: 60,
    category: "Running",
    sizes: [39, 40, 41, 42, 43, 44],
    tags: ["running", "p-6000"],
  },
];

const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@shoestore.dev";
const adminPassword = process.env.SEED_ADMIN_PASSWORD || crypto.randomBytes(12).toString("base64url");

await connectDatabase(process.env.MONGODB_URI || "mongodb://localhost:27017/shoes_store");

await Promise.all(
  products.map((product) =>
    Product.findOneAndUpdate(
      { slug: product.slug },
      { $set: product },
      { upsert: true, new: true, runValidators: true }
    )
  )
);

const existingAdmin = await User.findOne({ email: adminEmail });
if (!existingAdmin) {
  await User.create({
    name: "Demo Admin",
    email: adminEmail,
    password: adminPassword,
    role: "admin",
  });
} else if (existingAdmin.role !== "admin") {
  existingAdmin.role = "admin";
  await existingAdmin.save();
}

console.log("Seed completed: products upserted and admin account ensured");
console.log(`Admin email: ${adminEmail}`);
if (existingAdmin) {
  console.log("Admin account already existed; password was not changed");
} else if (process.env.SEED_ADMIN_PASSWORD) {
  console.log("Admin password loaded from SEED_ADMIN_PASSWORD");
} else {
  console.log(`Generated one-time admin password: ${adminPassword}`);
}
process.exit(0);
