// File: notificationRoutes.js
// Purpose: Defines protected API routes for user notifications.
// Important functionality:
//   - GET /: Fetches all notifications for the authenticated user.
//   - PATCH /:id/read: Marks an individual notification as read.

import express from "express";
import {
  getNotifications,
  markNotificationRead
} from "../controllers/notificationController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authenticate, getNotifications);
router.patch("/:id/read", authenticate, markNotificationRead);

export default router;
