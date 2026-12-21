import { Router } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import { isLoggedIn, allowRoles } from "../middlewares/auth.middleware.js";
import {
  createJobApplication,
  getMyJobApplications,
  getAllJobApplications,
  getJobApplicationById,
  reviewJobApplication,
} from "../controllers/jobApplications.controller.js";

const router = Router();

/**
 * POST /api/v1/job-applications
 * User applies for a company job
 * Access: User
 */
router.post(
  "/",
  isLoggedIn,
  allowRoles("user"),
  asyncHandler(createJobApplication)
);

/**
 * GET /api/v1/job-applications/my
 * Logged in user applications
 * Access: User
 */
router.get(
  "/my",
  isLoggedIn,
  allowRoles("user"),
  asyncHandler(getMyJobApplications)
);

/**
 * GET /api/v1/job-applications
 * Admin sees all, recruiter sees only own company applications
 * Access: Admin, Recruiter
 */
router.get(
  "/",
  isLoggedIn,
  allowRoles("admin", "recruiter"),
  asyncHandler(getAllJobApplications)
);

/**
 * GET /api/v1/job-applications/:id
 * View single application
 * Access: Admin, Recruiter, User
 */
router.get(
  "/:id",
  isLoggedIn,
  allowRoles("admin", "recruiter", "user"),
  asyncHandler(getJobApplicationById)
);

/**
 * PATCH /api/v1/job-applications/:id/review
 * Accept/reject application
 * Access: Admin, Recruiter
 */
router.patch(
  "/:id/review",
  isLoggedIn,
  allowRoles("admin", "recruiter"),
  asyncHandler(reviewJobApplication)
);

export default router;