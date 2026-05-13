// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: jsonwebtoken, JWT.

import jwt from "jsonwebtoken";

export const jwtSecret =
  process.env.JWT_SECRET || "local-demo-jwt-secret-change-before-deploy";

export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    },
    jwtSecret,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}
