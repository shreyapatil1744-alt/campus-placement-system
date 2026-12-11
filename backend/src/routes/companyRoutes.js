// File: companyRoutes.js
// Purpose: Defines API endpoints for Company profile management and Admin approval.
// Important functionality:
//   - GET /me, POST /, PUT /me, and DELETE /me manage the authenticated Company's profile/account.
//   - GET / & PATCH /:id/approval: Allows ADMIN users to list companies and approve/reject them.

import express from "express";
import {
  deactivateCompanyAccount,
  getMyCompany,
  getCompanies,
  approveCompany,
  saveCompanyProfile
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
  saveCompanyProfile
);

router.put(
  "/me",
  authenticate,
  authorize("COMPANY"),
  saveCompanyProfile
);

router.delete(
  "/me",
  authenticate,
  authorize("COMPANY"),
  deactivateCompanyAccount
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
