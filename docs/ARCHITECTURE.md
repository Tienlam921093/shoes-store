# Architecture

<!-- Language: Markdown. Frameworks/Libraries/Tools: HTML5, CSS3, ReactJS, Bootstrap, NodeJS, ExpressJS, MongoDB, JWT, Docker. -->

## Frontend

React/Vite renders the storefront. Bootstrap provides base UI behavior and custom CSS handles the portfolio-ready layout. Axios centralizes REST calls and injects JWT tokens.

## Backend

Express exposes REST endpoints for auth, products, orders and chatbot. Mongoose maps MongoDB collections. JWT protects order and admin product routes.

## Data Flow

1. React requests products from `GET /api/products`.
2. Cart state is kept in browser `localStorage`.
3. Checkout posts order items to `POST /api/orders` with JWT.
4. Server validates stock, creates the order and decrements product stock.
5. Chatbot sends a message to `POST /api/chatbot` and receives a rule-based reply.
