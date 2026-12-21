import { Router } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import { isLoggedIn, isAdmin, isRecruiter, isUser } from "../middlewares/auth.middleware.js";
import {
  getAdminDashboard,
  getRecruiterDashboard,
  getUserDashboard,
} from "../controllers/dashboard.controller.js";

const router = Router();

router.get("/admin", isLoggedIn, isAdmin, asyncHandler(getAdminDashboard));
router.get("/recruiter", isLoggedIn, isRecruiter, asyncHandler(getRecruiterDashboard));
router.get("/user", isLoggedIn, isUser, asyncHandler(getUserDashboard));

export default router;