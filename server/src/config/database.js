// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Mongoose, MongoDB.

import mongoose from "mongoose";

export async function connectDatabase(uri) {
  const databaseUri = uri || "mongodb://localhost:27017/shoes_store";

  mongoose.set("strictQuery", true);
  await mongoose.connect(databaseUri);
  console.log("MongoDB connected");
}
