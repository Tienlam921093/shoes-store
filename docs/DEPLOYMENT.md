# Deployment

<!-- Language: Markdown. Frameworks/Libraries/Tools: Docker, Docker Compose, React/Vite, ExpressJS, MongoDB Atlas, JWT. -->

## Local Docker

```bash
docker compose up --build
```

Open:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000/api/health`

## Production Recommendation

- Database: MongoDB Atlas.
- Backend: Render, Railway or Fly.io. Deploy `server/`.
- Frontend: Vercel or Netlify. Deploy `client/`.

Required backend env:

```bash
NODE_ENV=production
PORT=5000
CLIENT_URL=https://your-frontend-domain.com
MONGODB_URI=mongodb+srv://...
JWT_SECRET=long-random-secret
JWT_EXPIRES_IN=7d
```

Required frontend env:

```bash
VITE_API_URL=https://your-backend-domain.com/api
```
