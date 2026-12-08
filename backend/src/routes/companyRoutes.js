// File: companyRoutes.js
// Purpose: Defines API endpoints for Company profile management and Admin approval.
// Important functionality:
//   - GET /me & POST /: Allows authenticated COMPANY users to view and save their company profile.
//   - GET / & PATCH /:id/approval: Allows ADMIN users to list companies and approve/reject them.

import express from "express";
import {
  createCompany,
  getMyCompany,
  getCompanies,
  approveCompany
} from "../controllers/companyController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/me",
  authenticate,
  authorize("COMPANY"),
  getMyCompany
);

router.post(
  "/",
  authenticate,
  authorize("COMPANY"),
  createCompany
);

router.put(
  "/me",
  authenticate,
  authorize("COMPANY"),
  createCompany
);

router.get(
  "/",
  authenticate,
  authorize("ADMIN"),
  getCompanies
);

router.patch(
  "/:id/approval",
  authenticate,
  authorize("ADMIN"),
  approveCompany
);

export default router;
