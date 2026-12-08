// File: notificationController.js
// Purpose: Retrieves user notifications and marks notifications as read.
// Important functionality:
//   - getNotifications(): Returns all notifications belonging to the logged-in user, newest first.
//   - markNotificationRead(): Marks a specific notification as read for the authenticated user.

import pool from "../config/db.js";

// Get logged-in user's notifications
export const getNotifications = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, message, notification_type,
              reference_type, reference_id, is_read, created_at
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error("Notifications error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch notifications"
    });
  }
};

// Mark notification as read
export const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE id = ? AND user_id = ?`,
      [id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Notification not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification marked as read"
    });
  } catch (error) {
    console.error("Mark notification error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update notification"
    });
  }
};
