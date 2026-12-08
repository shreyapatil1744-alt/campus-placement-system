// File: interviewRoutes.js
// Purpose: Defines API endpoints for interview scheduling, student viewing, and result recording.
// Important functionality:
//   - Allows COMPANY and ADMIN users to schedule, update, and record interview results.
//   - Allows STUDENT users to view their scheduled interviews via GET /interviews/me.

import express from "express";
import {
  scheduleInterview,
  getMyInterviews,
  updateInterview,
  addInterviewResult
} from "../controllers/interviewController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/applications/:id/interviews",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  scheduleInterview
);

router.get(
  "/interviews/me",
  authenticate,
  authorize("STUDENT"),
  getMyInterviews
);

router.put(
  "/interviews/:id",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  updateInterview
);

router.post(
  "/interviews/:id/result",
  authenticate,
  authorize("COMPANY", "ADMIN"),
  addInterviewResult
);

export default router;
