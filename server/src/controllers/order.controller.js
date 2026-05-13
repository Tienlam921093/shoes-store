// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express, Mongoose, MongoDB, REST API.

import mongoose from "mongoose";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";

class OrderInputError extends Error {
  constructor(message) {
    super(message);
    this.statusCode = 400;
  }
}

export async function createOrder(req, res, next) {
  try {
    const { customer, items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Order items are required" });
    }

    const invalidItem = items.find(
      (item) =>
        !mongoose.Types.ObjectId.isValid(item.product) ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
    );

    if (invalidItem) {
      return res.status(400).json({
        message: "Cart contains invalid items. Clear your cart and add products again.",
      });
    }

    const productIds = items.map((item) => item.product);
    const products = await Product.find({ _id: { $in: productIds } });
    const productById = new Map(products.map((product) => [product._id.toString(), product]));

    const orderItems = items.map((item) => {
      const product = productById.get(item.product);
      if (!product) {
        throw new OrderInputError(
          "Some cart items are no longer available. Clear your cart and add them again."
        );
      }
      if (product.stock < item.quantity) {
        throw new OrderInputError(`${product.name} is out of stock`);
      }

      return {
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: item.quantity,
        size: item.size,
      };
    });

    const totalAmount = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      user: req.user?._id,
      customer,
      items: orderItems,
      totalAmount,
    });

    await Promise.all(
      orderItems.map((item) =>
        Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
      )
    );

    res.status(201).json({ order });
  } catch (error) {
    if (error.statusCode) {
      res.status(error.statusCode);
    }
    next(error);
  }
}

export async function listOrders(req, res, next) {
  try {
    const filter = req.user.role === "admin" ? {} : { user: req.user._id };
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
}
