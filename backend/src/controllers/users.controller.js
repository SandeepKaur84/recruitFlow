import bcrypt from "bcryptjs";
import User from "../models/User.model.js";
import Company from "../models/Company.model.js";
import { isValidEmail, isStrongPassword } from "../utils/validators.js";

export const createRecruiter = async (req, res) => {
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;
  const companyId = req.body.companyId;

  if (!name || !email || !password || !companyId) {
    return res.status(400).json({
      success: false,
      message: "Name, email, password and companyId are required.",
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

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: "User with this email already exists.",
    });
  }

  const company = await Company.findById(companyId);
  if (!company || !company.isActive) {
    return res.status(404).json({
      success: false,
      message: "Active company not found.",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const recruiter = await User.create({
    name,
    email,
    password: hashedPassword,
    role: "recruiter",
    company: company._id,
    skills: [],
    isActive: true,
    isCurrentlyHired: false,
    currentCompany: null,
    currentJobTitle: "",
    hiredAt: null,
    lastLoginAt: null,
  });

  const populatedRecruiter = await User.findById(recruiter._id)
    .select("-password")
    .populate("company", "name");

  return res.status(201).json({
    success: true,
    message: "Recruiter created successfully.",
    user: populatedRecruiter,
  });
};

export const getAllUsers = async (req, res) => {
  const { role, isActive } = req.query;

  const filter = {};

  if (role) {
    filter.role = role;
  }

  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  const users = await User.find(filter)
    .select("-password")
    .populate("company", "name")
    .populate("currentCompany", "name")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: users.length,
    users,
  });
};

export const getCandidates = async (req, res) => {
  const { skill, isAvailable } = req.query;

  const filter = {
    role: "user",
    isActive: true,
  };

  if (skill) {
    filter.skills = { $in: [skill.trim()] };
  }

  if (isAvailable === "true") {
    filter.isCurrentlyHired = false;
  }

  const users = await User.find(filter)
    .select("-password")
    .populate("currentCompany", "name")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: users.length,
    users,
  });
};

export const getUserById = async (req, res) => {
  const user = await User.findById(req.params.id)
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

export const updateUserStatus = async (req, res) => {
  const { isActive } = req.body;

  if (typeof isActive !== "boolean") {
    return res.status(400).json({
      success: false,
      message: "isActive must be a boolean.",
    });
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  user.isActive = isActive;
  await user.save();

  const updatedUser = await User.findById(user._id)
    .select("-password")
    .populate("company", "name")
    .populate("currentCompany", "name");

  return res.status(200).json({
    success: true,
    message: `User ${isActive ? "activated" : "deactivated"} successfully.`,
    user: updatedUser,
  });
};

export const updateMyProfile = async (req, res) => {
  const user = await User.findById(req.user.id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found.",
    });
  }

  const allowedFields = ["name", "skills"];
  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  if (updates.name !== undefined) {
    updates.name = String(updates.name).trim();
    if (updates.name.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Name should have at least 2 characters.",
      });
    }
  }

  if (updates.skills !== undefined) {
    if (!Array.isArray(updates.skills)) {
      return res.status(400).json({
        success: false,
        message: "skills must be an array.",
      });
    }

    updates.skills = updates.skills
      .map((item) => String(item).trim())
      .filter(Boolean);
  }

  Object.assign(user, updates);
  await user.save();

  const updatedUser = await User.findById(user._id)
    .select("-password")
    .populate("company", "name")
    .populate("currentCompany", "name");

  return res.status(200).json({
    success: true,
    message: "Profile updated successfully.",
    user: updatedUser,
  });
};