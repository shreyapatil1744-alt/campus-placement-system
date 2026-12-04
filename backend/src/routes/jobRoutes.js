
import express from "express";
import {
  createJob,
  approveJob,
  getJobs
} from "../controllers/jobController.js";

import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

router.get("/", authenticate, getJobs);

router.post(
  "/",
  authenticate,
  authorize("RECRUITER"),
  createJob
);

router.patch(
  "/:id/approval",
  authenticate,
  authorize("TPO"),
  approveJob
);

export default router;
