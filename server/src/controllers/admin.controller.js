// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express, Mongoose, MongoDB, REST API.

import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { User } from "../models/User.js";

const orderStatuses = ["pending", "confirmed", "shipping", "completed", "cancelled"];

function normalizeNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function productPayload(body) {
  return {
    name: String(body.name || "").trim(),
    slug: String(body.slug || "").trim().toLowerCase(),
    brand: String(body.brand || "Nike").trim(),
    category: String(body.category || "Sneakers").trim(),
    description: String(body.description || "").trim(),
    image: String(body.image || "").trim(),
    price: normalizeNumber(body.price),
    stock: normalizeNumber(body.stock),
    rating: normalizeNumber(body.rating, 4.7),
    sizes: Array.isArray(body.sizes)
      ? body.sizes.map(Number).filter(Number.isFinite)
      : String(body.sizes || "")
          .split(",")
          .map((size) => Number(size.trim()))
          .filter(Number.isFinite),
    tags: Array.isArray(body.tags)
      ? body.tags.map(String)
      : String(body.tags || "")
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
  };
}

export async function getAdminSummary(_req, res, next) {
  try {
    const [productCount, userCount, orderCount, revenueRows, recentOrders] =
      await Promise.all([
        Product.countDocuments(),
        User.countDocuments(),
        Order.countDocuments(),
        Order.aggregate([
          { $match: { status: { $ne: "cancelled" } } },
          { $group: { _id: null, revenue: { $sum: "$totalAmount" } } },
        ]),
        Order.find().sort({ createdAt: -1 }).limit(5),
      ]);

    res.json({
      metrics: {
        products: productCount,
        users: userCount,
        orders: orderCount,
        revenue: revenueRows[0]?.revenue || 0,
      },
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
}

export async function listAdminProducts(_req, res, next) {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ products });
  } catch (error) {
    next(error);
  }
}

export async function createAdminProduct(req, res, next) {
  try {
    const product = await Product.create(productPayload(req.body));
    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      productPayload(req.body),
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ product });
  } catch (error) {
    next(error);
  }
}

export async function deleteAdminProduct(req, res, next) {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted" });
  } catch (error) {
    next(error);
  }
}

export async function listAdminOrders(_req, res, next) {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ orders, statuses: orderStatuses });
  } catch (error) {
    next(error);
  }
}

export async function updateAdminOrderStatus(req, res, next) {
  try {
    const { status } = req.body;

    if (!orderStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
}

export async function listAdminUsers(_req, res, next) {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select("-password");
    res.json({ users });
  } catch (error) {
    next(error);
  }
}
