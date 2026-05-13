// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express, Mongoose, MongoDB, REST API.

import { Product } from "../models/Product.js";

export async function listProducts(req, res, next) {
  try {
    const { q, category, minPrice, maxPrice, sort = "newest" } = req.query;
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 48);
    const parsedMinPrice = Number(minPrice);
    const parsedMaxPrice = Number(maxPrice);
    const filter = {};

    if (q) filter.$text = { $search: q };
    if (category) filter.category = category;
    if (Number.isFinite(parsedMinPrice) || Number.isFinite(parsedMaxPrice)) {
      filter.price = {};
      if (Number.isFinite(parsedMinPrice)) filter.price.$gte = parsedMinPrice;
      if (Number.isFinite(parsedMaxPrice)) filter.price.$lte = parsedMaxPrice;
    }

    const sortMap = {
      newest: { createdAt: -1 },
      "price-asc": { price: 1 },
      "price-desc": { price: -1 },
      "rating-desc": { rating: -1 },
      "name-asc": { name: 1 },
    };
    const sortBy = sortMap[sort] || sortMap.newest;
    const skip = (page - 1) * limit;

    const [products, total, categories] = await Promise.all([
      Product.find(filter).sort(sortBy).skip(skip).limit(limit),
      Product.countDocuments(filter),
      Product.distinct("category"),
    ]);
    const pages = Math.max(Math.ceil(total / limit), 1);

    res.json({
      products,
      categories: categories.filter(Boolean).sort(),
      pagination: {
        page: Math.min(page, pages),
        limit,
        total,
        pages,
      },
      sort,
    });
  } catch (error) {
    next(error);
  }
}

export async function getProduct(req, res, next) {
  try {
    const product = await Product.findOne({ slug: req.params.slug });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ product });
  } catch (error) {
    next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ product });
  } catch (error) {
    next(error);
  }
}
