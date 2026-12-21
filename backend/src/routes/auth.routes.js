import { Router } from "express";
import { isLoggedIn } from "../middlewares/auth.middleware.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  register,
  login,
  getMe,
  verify,
  logout,
} from "../controllers/auth.controller.js";

const router = Router();

/**
 * POST /api/v1/auth/register
 * Register a normal end user account.
 * Access: Public
 * Body:
 * {
 *   "name": "Aman",
 *   "email": "aman@test.com",
 *   "password": "Test@123",
 *   "skills": ["react", "node"]
 * }
 * Response:
 * 201 {
 *   success: true,
 *   message: "Account created successfully.",
 *   user
 * }
 */
router.post("/register", asyncHandler(register));

/**
 * POST /api/v1/auth/login
 * Login with email and password.
 * Access: Public
 * Body:
 * {
 *   "email": "aman@test.com",
 *   "password": "Test@123"
 * }
 * Response:
 * 200 {
 *   success: true,
 *   message: "User logged in successfully.",
 *   user
 * }
 */
router.post("/login", asyncHandler(login));

/**
 * GET /api/v1/auth/me
 * Get current logged-in user profile.
 * Access: Private
 * Response:
 * 200 { success, user }
 */
router.get("/me", isLoggedIn, asyncHandler(getMe));

/**
 * GET /api/v1/auth/verify
 * Verify JWT cookie and return current user.
 * Access: Private
 * Response:
 * 200 { success, message, user }
 */
router.get("/verify", isLoggedIn, asyncHandler(verify));

/**
 * POST /api/v1/auth/logout
 * Logout current user and clear auth cookie.
 * Access: Private
 * Response:
 * 200 { success, message }
 */
router.post("/logout", isLoggedIn, logout);

export default router;