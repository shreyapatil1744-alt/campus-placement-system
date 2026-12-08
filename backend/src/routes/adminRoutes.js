// File: adminRoutes.js
// Purpose: Defines protected API routes for managing Admin profile data.
// Important functionality:
//   - Restricts all routes to authenticated ADMIN users.
//   - Exposes GET /me and PUT /me to view and update data stored in the admins table.

import express from "express";
import {
  getAdminProfile,
  updateAdminProfile
} from "../controllers/adminController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/me", getAdminProfile);
router.put("/me", updateAdminProfile);

export default router;
