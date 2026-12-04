
import express from "express";
import {
  scheduleInterview,
  getMyInterviews,
  updateInterview,
  addInterviewResult
} from "../controllers/interviewController.js";

import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

router.post(
  "/applications/:id/interviews",
  authenticate,
  authorize("RECRUITER", "TPO"),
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
  authorize("RECRUITER", "TPO"),
  updateInterview
);

router.post(
  "/interviews/:id/result",
  authenticate,
  authorize("RECRUITER", "TPO"),
  addInterviewResult
);

export default router;
