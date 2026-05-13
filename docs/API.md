# REST API

<!-- Language: Markdown. Frameworks/Libraries/Tools: ExpressJS, NodeJS, MongoDB, Mongoose, JWT, REST API. -->

Base URL: `http://localhost:5000/api`

## Health

`GET /health`

Returns service status and stack metadata.

## Auth

`POST /auth/register`

```json
{
  "name": "Customer",
  "email": "customer@example.com",
  "password": "Password123!"
}
```

`POST /auth/login`

Returns `{ user, token }`. Use the token as `Authorization: Bearer <token>`.

`GET /auth/me`

Requires JWT.

## Products

`GET /products`

Query params: `q`, `category`, `maxPrice`.

`GET /products/:slug`

`POST /products`

Requires admin JWT.

## Orders

`GET /orders`

Requires JWT. Admin sees all orders, customers see their own.

`POST /orders`

Requires JWT.

## Chatbot

`POST /chatbot`

```json
{
  "message": "Can you recommend shoes for daily use?"
}
```
