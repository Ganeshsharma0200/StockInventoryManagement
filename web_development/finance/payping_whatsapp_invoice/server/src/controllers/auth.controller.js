import jwt from "jsonwebtoken";
import { BusinessProfile } from "../models/BusinessProfile.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

function signToken(user) {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
}

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    businessName: user.businessName,
    role: user.role,
    plan: user.plan,
    planStartDate: user.planStartDate,
    planEndDate: user.planEndDate,
    disabled: user.disabled,
    createdAt: user.createdAt
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, password, phone, businessName } = req.body;
    if (!name || !email || !password || !phone || !businessName) {
      throw new AppError("Name, email, password, phone, and business name are required", 400);
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw new AppError("An account with this email already exists", 409);
    }

    const role = process.env.ADMIN_EMAIL?.toLowerCase() === email.toLowerCase() ? "admin" : "user";
    const user = await User.create({
      name,
      email,
      password,
      phone,
      businessName,
      role
    });

    await BusinessProfile.create({
      userId: user._id,
      businessName,
      ownerName: name,
      email,
      phone
    });

    res.status(201).json({
      token: signToken(user),
      user: serializeUser(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new AppError("Email and password are required", 400);
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError("Invalid email or password", 401);
    }

    if (user.disabled) {
      throw new AppError("Your account has been disabled", 403);
    }

    res.json({
      token: signToken(user),
      user: serializeUser(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  res.json({ user: serializeUser(req.user) });
}

export async function logout(_req, res) {
  res.json({ message: "Logged out" });
}
