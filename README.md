# Shoes Store Full-Stack Demo

<!-- Language: Markdown. Frameworks/Libraries/Tools: ReactJS, Vite, Bootstrap, ExpressJS, NodeJS, MongoDB, Mongoose, JWT, REST API, Docker. -->

Project này là bản nâng cấp full-stack cho folder `L0-JS`: frontend React, backend Express, MongoDB, JWT auth, REST API, Bootstrap UI, Docker Compose và chatbot demo để đưa vào CV.

## Tech Stack

- Frontend: HTML5 semantics in JSX, CSS3, React 18, Vite, React Router, Bootstrap 5, Axios.
- Backend: Node.js, Express.js, Mongoose, JWT, bcryptjs, Helmet, CORS, Morgan.
- Database: MongoDB.
- Tooling: Docker, Docker Compose, Node test runner.
- Feature demo: product catalog, product detail, cart, checkout, auth API, order API, chatbot API.

## Folder Structure

```text
client/                 React frontend
  src/
    components/         UI components
    context/            Cart/Auth state
    pages/              Route pages
    services/           REST API client
    styles/             CSS
server/                 Express backend
  src/
    config/             Mongo connection
    controllers/        Request handlers
    middleware/         Auth/error middleware
    models/             Mongoose schemas
    routes/             REST API routes
    seed/               Demo data seeder
docker/                 Docker files
scripts/                One-click Windows demo scripts
docs/                   API, deployment and architecture notes
```

## One-Click Windows Demo

Double-click this file:

```text
scripts/start-demo.bat
```

Or run:

```bash
npm run demo:windows
```

The script will:

- Check Node.js, npm and Docker CLI.
- Install missing dependencies in root, `client` and `server`.
- Open Docker Desktop if Docker is not running.
- Start the MongoDB container.
- Seed 8 demo products and the admin account.
- Start React/Vite and Express dev servers.
- Open the frontend in your browser.

Frontend: `http://localhost:5173`  
Backend health check: `http://localhost:5000/api/health`

## Manual Local Demo

1. Install dependencies:

```bash
npm install
npm --prefix client install
npm --prefix server install
```

2. Copy env files. This is recommended for deployment settings, but local demo has safe fallback values if env files are missing:

```bash
cp .env.example .env
cp server/.env.example server/.env
cp client/.env.example client/.env
```

3. Start MongoDB, seed data and run demo:

```bash
docker compose up -d mongo
npm run seed
npm run dev
```

## Docker Demo

```bash
docker compose up --build
```

## Deploy Notes

- Frontend: deploy `client` to Vercel/Netlify. Set `VITE_API_URL` to backend URL.
- Backend: deploy `server` to Render/Railway/Fly.io. Set `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`.
- Database: use MongoDB Atlas in production.

## Demo Account

After `npm run seed` or `scripts/start-demo.bat`, use the admin email configured by `SEED_ADMIN_EMAIL`.
Set `SEED_ADMIN_PASSWORD` in your local `.env` file before seeding, or use the generated one-time password printed by the seed command.
