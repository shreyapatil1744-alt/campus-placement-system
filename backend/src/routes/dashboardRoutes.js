// File: dashboardRoutes.js
// Purpose: Defines role-specific dashboard API routes for Student, Company, and Admin users.
// Important functionality:
//   - GET /student: Protected for STUDENT role.
//   - GET /company: Protected for COMPANY role.
//   - GET /admin: Protected for ADMIN role.

import express from "express";
import {
  getStudentDashboard,
  getCompanyDashboard,
  getAdminDashboard
} from "../controllers/dashboardController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/student",
  authenticate,
  authorize("STUDENT"),
  getStudentDashboard
);

router.get(
  "/company",
  authenticate,
  authorize("COMPANY"),
  getCompanyDashboard
);

router.get(
  "/admin",
  authenticate,
  authorize("ADMIN"),
  getAdminDashboard
);

export default router;
