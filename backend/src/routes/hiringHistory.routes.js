import { Router } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import { isLoggedIn, isAdmin } from "../middlewares/auth.middleware.js";
import {
  getMyHiringHistory,
  getAllHiringHistory,
} from "../controllers/hiringHistory.controller.js";

const router = Router();

/**
 * GET /api/v1/hiring-history/me
 * Logged-in user gets own hiring history.
 * Access: Logged-in user
 * Response:
 * 200 { success, count, history }
 */
router.get("/me", isLoggedIn, asyncHandler(getMyHiringHistory));

/**
 * GET /api/v1/hiring-history
 * Admin gets all hiring history.
 * Access: Admin
 * Response:
 * 200 { success, count, history }
 */
router.get("/", isLoggedIn, isAdmin, asyncHandler(getAllHiringHistory));

export default router;