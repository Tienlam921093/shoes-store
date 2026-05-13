// Language: JavaScript. Runtime: Node.js. Frameworks/Libraries: Express, Mongoose, bcryptjs, JWT.

import { User } from "../models/User.js";
import { signToken } from "../utils/token.js";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const trimmedName = String(name || "").trim();
    const trimmedEmail = String(email || "").trim().toLowerCase();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      return res.status(400).json({ message: "Name must be 2-80 characters" });
    }

    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({ message: "Email is not valid" });
    }

    if (!password || password.length < 8 || password.length > 128) {
      return res.status(400).json({ message: "Password must be 8-128 characters" });
    }

    const existingUser = await User.findOne({ email: trimmedEmail });
    if (existingUser) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const user = await User.create({
      name: trimmedName,
      email: trimmedEmail,
      password,
    });
    res.status(201).json({ user: serializeUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const trimmedEmail = String(email || "").trim().toLowerCase();
    const user = await User.findOne({ email: trimmedEmail }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    res.json({ user: serializeUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
}

export function me(req, res) {
  res.json({ user: serializeUser(req.user) });
}

export async function updateProfile(req, res, next) {
  try {
    const name = String(req.body.name || "").trim();

    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ message: "Name must be 2-80 characters" });
    }

    req.user.name = name;
    await req.user.save();

    res.json({
      message: "Profile updated",
      user: serializeUser(req.user),
    });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new password are required" });
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      return res.status(400).json({ message: "New password must be 8-128 characters" });
    }

    const user = await User.findById(req.user._id).select("+password");
    if (!user || !(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ message: "Current password is incorrect" });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: "Password changed successfully" });
  } catch (error) {
    next(error);
  }
}
