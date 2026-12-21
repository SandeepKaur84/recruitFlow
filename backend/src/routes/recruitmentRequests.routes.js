import { Router } from "express";
import asyncHandler from "../utils/asyncHandler.js";
import { isLoggedIn, allowRoles, isAdmin, isRecruiter, isUser } from "../middlewares/auth.middleware.js";
import {
  createRecruitmentRequest,
  getMySentRequests,
  getMyReceivedRequests,
  respondToRecruitmentRequest,
  getAllRequests,
} from "../controllers/recruitmentRequests.controller.js";

const router = Router();

/**
 * POST /api/v1/requests
 * Recruiter sends request to a candidate.
 * Access: Recruiter
 * Body:
 * {
 *   "candidateId": "user_id",
 *   "jobTitle": "MERN Developer",
 *   "requiredSkills": ["react", "node", "mongodb"],
 *   "message": "We want to hire you"
 * }
 * Response:
 * 201 { success, message, request }
 */
router.post("/", isLoggedIn, isRecruiter, asyncHandler(createRecruitmentRequest));

/**
 * GET /api/v1/requests/sent/me
 * Recruiter gets own sent requests.
 * Access: Recruiter
 * Response:
 * 200 { success, count, requests }
 */
router.get("/sent/me", isLoggedIn, isRecruiter, asyncHandler(getMySentRequests));

/**
 * GET /api/v1/requests/received/me
 * Candidate gets own received requests.
 * Access: User
 * Response:
 * 200 { success, count, requests }
 */
router.get("/received/me", isLoggedIn, isUser, asyncHandler(getMyReceivedRequests));

/**
 * PATCH /api/v1/requests/:id/respond
 * Candidate accepts or rejects request.
 * Access: User
 * Params:
 * :id = request id
 * Body:
 * { "status": "accepted" } or { "status": "rejected" }
 * Response:
 * 200 { success, message, request }
 */
router.patch("/:id/respond", isLoggedIn, isUser, asyncHandler(respondToRecruitmentRequest));

/**
 * GET /api/v1/requests
 * Admin gets all recruitment requests.
 * Access: Admin
 * Query (optional):
 * ?status=pending|accepted|rejected
 * Response:
 * 200 { success, count, requests }
 */
router.get("/", isLoggedIn, isAdmin, asyncHandler(getAllRequests));

export default router;