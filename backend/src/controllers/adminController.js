// File: adminController.js
// Purpose: Manages Admin profile data stored in the separate admins table.
// Important functionality:
//   - getAdminProfile(): Returns the authenticated admin's profile joined with user account info.
//   - updateAdminProfile(): Updates admin details such as full_name, phone_number, designation, department, and employee_id.

import pool from "../config/db.js";

// Get own admin profile
export const getAdminProfile = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT a.*, u.name, u.status
       FROM admins a
       JOIN users u ON a.user_id = u.id
       WHERE a.user_id = ?`,
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Admin profile not found"
      });
    }

    return res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error("Get admin profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to get admin profile"
    });
  }
};

// Update own admin profile
export const updateAdminProfile = async (req, res) => {
  try {
    const {
      full_name,
      phone_number,
      designation,
      department,
      employee_id
    } = req.body || {};

    const [result] = await pool.execute(
      `UPDATE admins
       SET full_name = COALESCE(?, full_name),
           phone_number = COALESCE(?, phone_number),
           designation = COALESCE(?, designation),
           department = COALESCE(?, department),
           employee_id = COALESCE(?, employee_id)
       WHERE user_id = ?`,
      [
        full_name?.trim() || null,
        phone_number ?? null,
        designation ?? null,
        department ?? null,
        employee_id?.trim() || null,
        req.user.id
      ]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Admin profile not found"
      });
    }

    return res.json({
      success: true,
      message: "Admin profile updated successfully"
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Employee ID is already assigned to another admin"
      });
    }

    console.error("Update admin profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update admin profile"
    });
  }
};
