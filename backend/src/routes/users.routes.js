import { Router } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import { isLoggedIn, allowRoles, isAdmin } from "../middlewares/auth.middleware.js";
import {
  getAllUsers,
  getCandidates,
  getUserById,
  updateUserStatus,
  updateMyProfile,
  createRecruiter,
} from "../controllers/users.controller.js";

const router = Router();

/**
 * POST /api/v1/users/recruiters
 * Create recruiter user.
 * Access: Admin
 * Body:
 * {
 *   "name": "Rahul",
 *   "email": "rahul@test.com",
 *   "password": "Test@123",
 *   "companyId": "company_object_id"
 * }
 * Response:
 * 201 { success, message, user }
 */
router.post("/recruiters", isLoggedIn, isAdmin, asyncHandler(createRecruiter));

/**
 * GET /api/v1/users
 * Get all users.
 * Access: Admin
 * Query (optional):
 * ?role=user|recruiter|admin
 * ?isActive=true|false
 * Response:
 * 200 { success, count, users }
 */
router.get("/", isLoggedIn, isAdmin, asyncHandler(getAllUsers));

/**
 * GET /api/v1/users/candidates
 * Get all candidate users for recruiter/admin.
 * Access: Recruiter, Admin
 * Query (optional):
 * ?skill=react
 * ?isAvailable=true
 * Response:
 * 200 { success, count, users }
 */
router.get(
  "/candidates",
  isLoggedIn,
  allowRoles("recruiter", "admin"),
  asyncHandler(getCandidates)
);

/**
 * GET /api/v1/users/:id
 * Get single user by id.
 * Access: Admin
 * Params:
 * :id = user id
 * Response:
 * 200 { success, user }
 */
router.get("/:id", isLoggedIn, isAdmin, asyncHandler(getUserById));

/**
 * PATCH /api/v1/users/:id/status
 * Activate or deactivate a user.
 * Access: Admin
 * Params:
 * :id = user id
 * Body:
 * { "isActive": true }
 * Response:
 * 200 { success, message, user }
 */
router.patch("/:id/status", isLoggedIn, isAdmin, asyncHandler(updateUserStatus));

/**
 * PATCH /api/v1/users/profile/me
 * Update own profile.
 * Access: Logged-in user or recruiter or admin
 * Body:
 * {
 *   "name": "Updated Name",
 *   "skills": ["react", "node"],
 *   "currentJobTitle": "Frontend Developer"
 * }
 * Response:
 * 200 { success, message, user }
 */
router.patch("/profile/me", isLoggedIn, asyncHandler(updateMyProfile));

export default router;