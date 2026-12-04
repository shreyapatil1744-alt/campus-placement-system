
import express from "express";
import {
  createCompany,
  getCompanies,
  approveCompany
} from "../controllers/companyController.js";

import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorize("RECRUITER"),
  createCompany
);

router.get(
  "/",
  authenticate,
  authorize("TPO"),
  getCompanies
);

router.patch(
  "/:id/approval",
  authenticate,
  authorize("TPO"),
  approveCompany
);

export default router;
