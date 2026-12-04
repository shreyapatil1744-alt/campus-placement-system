
import express from "express";
import {
  createProfile,
  getProfile,
  updateProfile
} from "../controllers/studentController.js";

import { uploadResume } from "../controllers/resumeController.js";
import upload from "../config/upload.js";
import { authenticate, authorize } from "../middleware/auth.js";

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
