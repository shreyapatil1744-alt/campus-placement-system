
import express from "express";
import { applyForJob } from "../controllers/applicationController.js";
import { authenticate, authorize } from "../middleware/auth.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  authorize("STUDENT"),
  applyForJob
);

export default router;
