import { Router } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import {
  isLoggedIn,
  allowRoles,
  isAdmin,
} from "../middlewares/auth.middleware.js";
import {
  createCompany,
  getCompanies,
  getCompanyById,
  updateCompany,
  updateCompanyStatus,
} from "../controllers/companies.controller.js";

const router = Router();

router.post("/", isLoggedIn, isAdmin, asyncHandler(createCompany));

router.get(
  "/",
  isLoggedIn,
  allowRoles("admin", "recruiter", "user"),
  asyncHandler(getCompanies)
);

router.get(
  "/:id",
  isLoggedIn,
  allowRoles("admin", "recruiter"),
  asyncHandler(getCompanyById)
);

router.patch("/:id", isLoggedIn, isAdmin, asyncHandler(updateCompany));

router.patch(
  "/:id/status",
  isLoggedIn,
  isAdmin,
  asyncHandler(updateCompanyStatus)
);

export default router;