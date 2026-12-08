// File: jobRoutes.js
// Purpose: Defines API endpoints for listing, creating, and approving job postings.
// Important functionality:
//   - GET /: Lists jobs for authenticated users (all jobs for ADMIN, active published jobs for others).
//   - POST /: Allows approved COMPANY users to create a job posting.
//   - PATCH /:id/approval: Allows ADMIN users to approve or reject pending jobs.

import express from "express";
import {
  createJob,
  approveJob,
  getJobs
} from "../controllers/jobController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authenticate, getJobs);

router.post(
  "/",
  authenticate,
  authorize("COMPANY"),
  createJob
);

router.patch(
  "/:id/approval",
  authenticate,
  authorize("ADMIN"),
  approveJob
);

export default router;
