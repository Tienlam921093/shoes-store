// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express, MongoDB/Mongoose, JWT, Helmet, CORS, Morgan, REST API.

import dotenv from "dotenv";
import app from "./server.js";
import { connectDatabase } from "./config/database.js";

dotenv.config();

const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGODB_URI || "mongodb://localhost:27017/shoes_store";

await connectDatabase(mongoUri);

function listenWithFallback(currentPort, attemptsLeft = 2) {
  const server = app.listen(currentPort, () => {
    console.log(`Shoes Store API is running on http://localhost:${currentPort}`);
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE" && attemptsLeft > 0) {
      const nextPort = Number(currentPort) + 1;
      console.warn(`Port ${currentPort} is in use. Trying ${nextPort}...`);
      listenWithFallback(nextPort, attemptsLeft - 1);
      return;
    }

    throw error;
  });
}

listenWithFallback(port);
