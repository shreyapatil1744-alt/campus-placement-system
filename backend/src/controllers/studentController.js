
import pool from "../config/db.js";

// Create student profile
export const createProfile = async (req, res) => {
  try {
    const {
      roll_number,
      graduation_year,
      cgpa,
      backlogs,
      phone
    } = req.body;

    if (!roll_number || !graduation_year || cgpa === undefined) {
      return res.status(400).json({
        success: false,
        message: "Please enter all required details"
      });
    }

    if (Number(cgpa) < 0 || Number(cgpa) > 10) {
      return res.status(400).json({
        success: false,
        message: "CGPA must be between 0 and 10"
      });
    }

    if (Number(backlogs ?? 0) < 0) {
      return res.status(400).json({
        success: false,
        message: "Backlogs cannot be negative"
      });
    }

    await pool.execute(
      `INSERT INTO students
       (user_id, roll_number, graduation_year, cgpa, backlogs, phone)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        roll_number,
        graduation_year,
        cgpa,
        backlogs ?? 0,
        phone ?? null
      ]
    );

    res.status(201).json({
      success: true,
      message: "Student profile created successfully"
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Profile or roll number already exists"
      });
    }

    res.status(500).json({
      success: false,
      message: "Unable to create profile"
    });
  }
};

// Get own student profile
export const getProfile = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT s.*, u.name, u.email
       FROM students s
       JOIN users u ON s.user_id = u.id
       WHERE s.user_id = ?`,
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found"
      });
    }

    res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to get profile"
    });
  }
};

// Update own profile
export const updateProfile = async (req, res) => {
  try {
    const { roll_number, graduation_year, cgpa, backlogs, phone } = req.body;

    if (cgpa !== undefined && (Number(cgpa) < 0 || Number(cgpa) > 10)) {
      return res.status(400).json({
        success: false,
        message: "CGPA must be between 0 and 10"
      });
    }

    if (backlogs !== undefined && Number(backlogs) < 0) {
      return res.status(400).json({
        success: false,
        message: "Backlogs cannot be negative"
      });
    }

    const [result] = await pool.execute(
      `UPDATE students
       SET roll_number = COALESCE(?, roll_number),
           graduation_year = COALESCE(?, graduation_year),
           cgpa = COALESCE(?, cgpa),
           backlogs = COALESCE(?, backlogs),
           phone = COALESCE(?, phone)
       WHERE user_id = ?`,
      [
        roll_number ?? null,
        graduation_year ?? null,
        cgpa ?? null,
        backlogs ?? null,
        phone ?? null,
        req.user.id
      ]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Create your profile first"
      });
    }

    res.json({
      success: true,
      message: "Profile updated successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update profile"
    });
  }
};
