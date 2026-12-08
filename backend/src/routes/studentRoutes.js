// File: studentRoutes.js
// Purpose: Defines student profile and resume upload API routes.
// Important functionality:
//   - Protects all routes with authenticate and authorize("STUDENT").
//   - Exposes POST /profile, GET /me, PUT /me, and POST /me/resume (PDF upload via Multer).

import express from "express";
import {
  createProfile,
  getProfile,
  updateProfile
} from "../controllers/studentController.js";
import { uploadResume } from "../controllers/resumeController.js";
import upload from "../config/upload.js";
import { authenticate, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(authenticate, authorize("STUDENT"));

router.post("/profile", createProfile);
router.get("/me", getProfile);
router.put("/me", updateProfile);

router.post(
  "/me/resume",
  upload.single("resume"),
  uploadResume
);

export default router;
