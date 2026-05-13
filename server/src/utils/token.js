// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: jsonwebtoken, JWT.

import jwt from "jsonwebtoken";

const fallbackJwtSecret = "local-demo-jwt-secret-change-before-deploy";
const configuredJwtSecret = process.env.JWT_SECRET;
const isProduction = process.env.NODE_ENV === "production";
const insecureSecretPatterns = ["change-this-secret", "change-me", "local-demo"];

if (
  isProduction &&
  (!configuredJwtSecret ||
    configuredJwtSecret.length < 32 ||
    insecureSecretPatterns.some((pattern) => configuredJwtSecret.includes(pattern)))
) {
  throw new Error(
    "JWT_SECRET must be set to a strong production secret of at least 32 characters"
  );
}

export const jwtSecret = configuredJwtSecret || fallbackJwtSecret;

export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
    },
    jwtSecret,
    {
      algorithm: "HS256",
      expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    }
  );
}
