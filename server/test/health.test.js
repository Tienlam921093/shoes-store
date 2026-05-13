// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Node test runner, Supertest, Express.

import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/server.js";
import { createOrder } from "../src/controllers/order.controller.js";
import { login } from "../src/controllers/auth.controller.js";
import { Product } from "../src/models/Product.js";
import { User } from "../src/models/User.js";

test("GET /api/health returns service metadata", async () => {
  const response = await request(app).get("/api/health").expect(200);

  assert.equal(response.body.status, "ok");
  assert.equal(response.body.service, "shoes-store-api");
  assert.ok(response.body.stack.includes("Express"));
});

test("POST /api/auth/register validates weak passwords before database work", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test Customer",
      email: "customer@example.com",
      password: "short",
    })
    .expect(400);

  assert.match(response.body.message, /Password/);
});

test("POST /api/auth/register validates invalid email before database work", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({
      name: "Test Customer",
      email: "invalid-email",
      password: "Password123!",
    })
    .expect(400);

  assert.match(response.body.message, /Email/);
});

test("createOrder rejects invalid cart product ids without database lookup", async () => {
  const req = {
    body: {
      customer: {},
      items: [{ product: "demo-1", quantity: 1, size: 39 }],
    },
  };
  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  await createOrder(req, res, () => {});

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /invalid items/i);
});

test("createOrder marks stale cart products as a bad request", async (t) => {
  t.mock.method(Product, "findOneAndUpdate", async () => null);
  t.mock.method(Product, "findById", async () => null);

  const req = {
    body: {
      customer: {},
      items: [{ product: "6a032e5caf8727412a4b79c5", quantity: 1, size: 39 }],
    },
  };
  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  let nextError;

  await createOrder(req, res, (error) => {
    nextError = error;
  });

  assert.equal(res.statusCode, 400);
  assert.match(nextError.message, /no longer available/i);
});

test("login normalizes email before looking up the user", async (t) => {
  const user = {
    _id: { toString: () => "user-1" },
    name: "Test Customer",
    email: "customer@example.com",
    role: "customer",
    comparePassword: async (password) => password === "Password123!",
  };
  let queryEmail;
  t.mock.method(User, "findOne", (query) => {
    queryEmail = query.email;
    return {
      select: async () => user,
    };
  });

  const req = {
    body: {
      email: "  Customer@Example.com  ",
      password: "Password123!",
    },
  };
  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  await login(req, res, () => {});

  assert.equal(queryEmail, "customer@example.com");
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.user.email, "customer@example.com");
});
