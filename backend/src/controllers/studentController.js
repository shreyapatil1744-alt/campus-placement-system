// File: studentController.js
// Purpose: Manages student profile creation, retrieval, and updates in the students table.
// Important functionality:
//   - Validates unique PRN number (university-issued), unique roll number, Computer course/stream (BCS, BCA, BSC),
//     current year of study (First Year, Second Year, Third Year, Final Year), CGPA, and backlog count.
//   - Syncs full_name and email from the authenticated user record in users.

import pool from "../config/db.js";

const ALLOWED_COURSES = ["BCS", "BCA", "BSC"];

const STUDY_YEAR_MAP = {
  "first year": "First Year",
  "first_year": "First Year",
  "1": "First Year",
  "1st year": "First Year",
  "second year": "Second Year",
  "second_year": "Second Year",
  "2": "Second Year",
  "2nd year": "Second Year",
  "third year": "Third Year",
  "third_year": "Third Year",
  "3": "Third Year",
  "3rd year": "Third Year",
  "final year": "Final Year",
  "final_year": "Final Year",
  "final/last year": "Final Year",
  "final / last year": "Final Year",
  "last year": "Final Year",
  "4": "Final Year",
  "4th year": "Final Year"
};

const normalizeCourse = (value) => {
  if (typeof value !== "string") return "";
  const upper = value.trim().toUpperCase();
  return ALLOWED_COURSES.includes(upper) ? upper : "";
};

const normalizeStudyYear = (value) => {
  if (typeof value !== "string") return "";
  return STUDY_YEAR_MAP[value.trim().toLowerCase()] || "";
};

// Create student profile
export const createProfile = async (req, res) => {
  try {
    const {
      prn_number,
      roll_number,
      department,
      course,
      study_year,
      graduation_year,
      cgpa,
      backlog_count,
      backlogs,
      phone_number,
      phone,
      skills
    } = req.body || {};

    const cleanPrn = typeof prn_number === "string" ? prn_number.trim() : "";
    const cleanRoll = typeof roll_number === "string" ? roll_number.trim() : "";
    const normalizedCourse = normalizeCourse(course);
    const normalizedStudyYear = normalizeStudyYear(study_year);
    const cleanDepartment =
      typeof department === "string" && department.trim()
        ? department.trim()
        : "Computer";
    const resolvedBacklogs = Number(backlog_count ?? backlogs ?? 0);
    const resolvedPhone = phone_number ?? phone ?? null;

    if (
      !cleanPrn ||
      !cleanRoll ||
      !course ||
      !study_year ||
      !graduation_year ||
      cgpa === undefined ||
      cgpa === ""
    ) {
      return res.status(400).json({
        success: false,
        message:
          "PRN number, roll number, course, current year of study, graduation year, and CGPA are required"
      });
    }

    if (!normalizedCourse) {
      return res.status(400).json({
        success: false,
        message: "Course must be BCS, BCA, or BSC"
      });
    }

    if (!normalizedStudyYear) {
      return res.status(400).json({
        success: false,
        message:
          "Current year of study must be First Year, Second Year, Third Year, or Final Year"
      });
    }

    if (Number(cgpa) < 0 || Number(cgpa) > 10) {
      return res.status(400).json({
        success: false,
        message: "CGPA must be between 0 and 10"
      });
    }

    if (Number.isNaN(resolvedBacklogs) || resolvedBacklogs < 0) {
      return res.status(400).json({
        success: false,
        message: "Backlogs cannot be negative"
      });
    }

    const [[user]] = await pool.execute(
      `SELECT name, email FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found"
      });
    }

    await pool.execute(
      `INSERT INTO students
       (user_id, full_name, email, phone_number, prn_number, roll_number,
        department, course, study_year, graduation_year, cgpa, backlog_count, skills)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        user.name,
        user.email,
        resolvedPhone,
        cleanPrn,
        cleanRoll,
        cleanDepartment,
        normalizedCourse,
        normalizedStudyYear,
        Number(graduation_year),
        Number(cgpa),
        resolvedBacklogs,
        skills ?? null
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Student profile created successfully"
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Profile, PRN number, or roll number already exists"
      });
    }

    console.error("Create student profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create profile"
    });
  }
};

// Get own student profile
export const getProfile = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT s.*, u.name, u.email AS account_email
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

    const row = rows[0];
    return res.json({
      success: true,
      data: {
        ...row,
        phone: row.phone_number,
        backlogs: row.backlog_count
      }
    });
  } catch (error) {
    console.error("Get student profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to get profile"
    });
  }
};

// Update own profile
export const updateProfile = async (req, res) => {
  try {
    const {
      prn_number,
      roll_number,
      department,
      course,
      study_year,
      graduation_year,
      cgpa,
      backlog_count,
      backlogs,
      phone_number,
      phone,
      skills
    } = req.body || {};

    let normalizedCourse = null;
    if (course !== undefined && course !== "") {
      normalizedCourse = normalizeCourse(course);
      if (!normalizedCourse) {
        return res.status(400).json({
          success: false,
          message: "Course must be BCS, BCA, or BSC"
        });
      }
    }

    let normalizedStudyYear = null;
    if (study_year !== undefined && study_year !== "") {
      normalizedStudyYear = normalizeStudyYear(study_year);
      if (!normalizedStudyYear) {
        return res.status(400).json({
          success: false,
          message:
            "Current year of study must be First Year, Second Year, Third Year, or Final Year"
        });
      }
    }

    if (
      cgpa !== undefined &&
      cgpa !== "" &&
      (Number(cgpa) < 0 || Number(cgpa) > 10)
    ) {
      return res.status(400).json({
        success: false,
        message: "CGPA must be between 0 and 10"
      });
    }

    const rawBacklogs = backlog_count ?? backlogs;
    if (
      rawBacklogs !== undefined &&
      rawBacklogs !== "" &&
      Number(rawBacklogs) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Backlogs cannot be negative"
      });
    }

    const cleanPrn =
      typeof prn_number === "string" && prn_number.trim()
        ? prn_number.trim()
        : null;
    const cleanRoll =
      typeof roll_number === "string" && roll_number.trim()
        ? roll_number.trim()
        : null;
    const cleanDepartment =
      typeof department === "string" && department.trim()
        ? department.trim()
        : null;
    const resolvedPhone = phone_number ?? phone ?? null;

    const [result] = await pool.execute(
      `UPDATE students
       SET prn_number = COALESCE(?, prn_number),
           roll_number = COALESCE(?, roll_number),
           department = COALESCE(?, department),
           course = COALESCE(?, course),
           study_year = COALESCE(?, study_year),
           graduation_year = COALESCE(?, graduation_year),
           cgpa = COALESCE(?, cgpa),
           backlog_count = COALESCE(?, backlog_count),
           phone_number = COALESCE(?, phone_number),
           skills = COALESCE(?, skills)
       WHERE user_id = ?`,
      [
        cleanPrn,
        cleanRoll,
        cleanDepartment,
        normalizedCourse,
        normalizedStudyYear,
        graduation_year ? Number(graduation_year) : null,
        cgpa !== undefined && cgpa !== "" ? Number(cgpa) : null,
        rawBacklogs !== undefined && rawBacklogs !== ""
          ? Number(rawBacklogs)
          : null,
        resolvedPhone,
        skills ?? null,
        req.user.id
      ]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Create your profile first"
      });
    }

    return res.json({
      success: true,
      message: "Profile updated successfully"
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "PRN number or roll number already belongs to another student"
      });
    }

    console.error("Update student profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update profile"
    });
  }
};
