// File: applicationRoutes.js
// Purpose: Defines API endpoints for student job applications.
// Important functionality:
//   - POST /: Allows authenticated STUDENT users to apply for a job.
//   - GET /me: Allows authenticated STUDENT users to view their application history.

import express from "express";
import {
  applyForJob,
  getMyApplications
} from "../controllers/applicationController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorize("STUDENT"),
  applyForJob
);

router.get(
  "/me",
  authenticate,
  authorize("STUDENT"),
  getMyApplications
);

export default router;
