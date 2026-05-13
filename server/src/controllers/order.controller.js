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
  const decrementedItems = [];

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

    const orderItems = [];

    for (const item of items) {
      const product = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!product) {
        const existingProduct = await Product.findById(item.product);
        if (!existingProduct) {
          throw new OrderInputError(
            "Some cart items are no longer available. Clear your cart and add them again."
          );
        }

        throw new OrderInputError(
          `${existingProduct.name} does not have enough stock`
        );
      }

      decrementedItems.push({
        product: product._id,
        quantity: item.quantity,
      });

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: item.quantity,
        size: item.size,
      });
    }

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

    res.status(201).json({ order });
  } catch (error) {
    if (decrementedItems.length > 0) {
      await Promise.allSettled(
        decrementedItems.map((item) =>
          Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
        )
      );
    }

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
