import { Router } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import { isLoggedIn, allowRoles } from "../middlewares/auth.middleware.js";
import {
  resignFromCompany,
  fireEmployee,
  getEmploymentHistory,
} from "../controllers/employment.controller.js";

const router = Router();

/**
 * POST /api/v1/employment/resign
 * Logged-in user resigns from their current company.
 * Access: User
 */
router.post(
  "/resign",
  isLoggedIn,
  allowRoles("user"),
  asyncHandler(resignFromCompany)
);

/**
 * POST /api/v1/employment/fire
 * Admin or Recruiter fires an employee.
 * Access: Admin, Recruiter
 * Body: { candidateId, reason? }
 */
router.post(
  "/fire",
  isLoggedIn,
  allowRoles("admin", "recruiter"),
  asyncHandler(fireEmployee)
);

/**
 * GET /api/v1/employment/history
 * Role-filtered: user sees own, recruiter sees their company, admin sees all.
 * Access: Admin, Recruiter, User
 * Query (optional): ?type=resigned|fired
 */
router.get(
  "/history",
  isLoggedIn,
  allowRoles("admin", "recruiter", "user"),
  asyncHandler(getEmploymentHistory)
);

export default router;