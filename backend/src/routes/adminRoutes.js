// File: adminRoutes.js
// Purpose: Defines protected API routes for managing Admin profile data.
// Important functionality:
//   - Restricts all routes to authenticated ADMIN users.
//   - Exposes GET, PUT, and DELETE /me for Admin profile and account management.
//   - Exposes CRUD routes for student profiles; DELETE deactivates the student's account.

import express from "express";
import {
  createStudentProfile,
  deactivateAdminAccount,
  deactivateStudent,
  getAdminProfile,
  getStudent,
  getStudents,
  updateAdminProfile,
  updateStudent
} from "../controllers/adminController.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/me", getAdminProfile);
router.put("/me", updateAdminProfile);
router.delete("/me", deactivateAdminAccount);

router.get("/students", getStudents);
router.post("/students", createStudentProfile);
router.get("/students/:id", getStudent);
router.put("/students/:id", updateStudent);
router.delete("/students/:id", deactivateStudent);

export default router;
