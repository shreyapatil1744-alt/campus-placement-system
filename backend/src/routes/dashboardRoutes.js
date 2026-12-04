
import express from "express";
import {
  getStudentDashboard,
  getRecruiterDashboard,
  getTPODashboard
} from "../controllers/dashboardController.js";

import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

router.get(
  "/student",
  authenticate,
  authorize("STUDENT"),
  getStudentDashboard
);

router.get(
  "/recruiter",
  authenticate,
  authorize("RECRUITER"),
  getRecruiterDashboard
);

router.get(
  "/tpo",
  authenticate,
  authorize("TPO"),
  getTPODashboard
);

export default router;
