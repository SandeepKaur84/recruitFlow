import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.model.js";
import { isValidEmail, isStrongPassword } from "../utils/validators.js";

const isProd = process.env.NODE_ENV === "production";

// In production the frontend and backend live on different domains,
// so the auth cookie must be SameSite=None; Secure to be sent cross-site.
// The website and API are served from one address, so a normal "lax" cookie works
// and isn't blocked by browsers. If you host the website on a different domain,
// set COOKIE_SAMESITE=none (requires HTTPS).
const SAME_SITE = (process.env.COOKIE_SAMESITE || "lax").toLowerCase();

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProd || SAME_SITE === "none",
  sameSite: SAME_SITE,
};

const COOKIE_OPTIONS = {
  ...BASE_COOKIE_OPTIONS,
  maxAge: 1000 * 60 * 60 * 24 * 7,
};

const signToken = (user) =>
  jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  skills: user.skills || [],
  company: user.company || null,
  isCurrentlyHired: user.isCurrentlyHired,
  currentCompany: user.currentCompany || null,
  currentJobTitle: user.currentJobTitle || "",
  hiredAt: user.hiredAt || null,
  isActive: user.isActive,
  lastLoginAt: user.lastLoginAt || null,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const register = async (req, res) => {
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;
  const skills = Array.isArray(req.body.skills)
    ? req.body.skills.map((item) => String(item).trim()).filter(Boolean)
    : [];

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Name, email and password are required.",
    });
  }

  if (name.length < 2) {
    return res.status(400).json({
      success: false,
      message: "Name should have at least 2 characters.",
    });
  }

  if (!isValidEmail(email)) {
    return res.status(400).json({
      success: false,
      message: "Invalid email format.",
    });
  }

  const passwordError = isStrongPassword(password);
  if (passwordError) {
    return res.status(400).json({
      success: false,
      message: passwordError,
    });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({
      success: false,
      message: "User with the given email already exists.",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const newUser = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "user",
    skills,
    company: null,
    isCurrentlyHired: false,
    currentCompany: null,
    currentJobTitle: "",
    hiredAt: null,
    isActive: true,
    lastLoginAt: null,
  });

  const token = signToken(newUser);
  res.cookie("token", token, COOKIE_OPTIONS);

  return res.status(201).json({
    success: true,
    message: "Account created successfully.",
    user: sanitizeUser(newUser),
  });
};

export const login = async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required.",
    });
  }

  const user = await User.findOne({ email })
    .populate("company", "name")
    .populate("currentCompany", "name");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials.",
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      message: "Your account is inactive. Please contact admin.",
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials.",
    });
  }

  user.lastLoginAt = new Date();
  await user.save();

  const token = signToken(user);
  res.cookie("token", token, COOKIE_OPTIONS);

  return res.status(200).json({
    success: true,
    message: "User logged in successfully.",
    user: sanitizeUser(user),
  });
};

export const getMe = async (req, res) => {
  const user = await User.findById(req.user.id)
    .select("-password")
    .populate("company", "name")
    .populate("currentCompany", "name");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  return res.status(200).json({
    success: true,
    user,
  });
};

export const verify = async (req, res) => {
  const user = await User.findById(req.user.id)
    .select("-password")
    .populate("company", "name")
    .populate("currentCompany", "name");

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "User verified successfully.",
    user,
  });
};

export const logout = (req, res) => {
  res.clearCookie("token", BASE_COOKIE_OPTIONS);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};