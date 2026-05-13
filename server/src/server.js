// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express, Helmet, CORS, Morgan, express-rate-limit, REST API.

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import productRoutes from "./routes/product.routes.js";
import orderRoutes from "./routes/order.routes.js";
import chatbotRoutes from "./routes/chatbot.routes.js";
import { notFound, errorHandler } from "./middleware/error.middleware.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get("/", (_req, res) => {
  res.type("html").send(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Shoes Store API</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 760px; margin: 48px auto; line-height: 1.6; }
          code, a { color: #1f6f5b; }
        </style>
      </head>
      <body>
        <h1>Shoes Store API is running</h1>
        <p>This port is the Express backend. Open the React frontend at <a href="http://localhost:5173">http://localhost:5173</a>.</p>
        <p>Health check: <a href="/api/health">/api/health</a></p>
      </body>
    </html>
  `);
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "shoes-store-api",
    stack: ["Express", "MongoDB", "JWT", "REST API"],
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/chatbot", chatbotRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;
