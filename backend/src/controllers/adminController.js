// File: adminController.js
// Purpose: Manages Admin profiles and Admin-only student records.
// Important functionality:
//   - getAdminProfile(): Returns the authenticated admin's profile joined with user account info.
//   - updateAdminProfile(): Updates admin details such as full_name, phone_number, designation, department, and employee_id.
//   - Student handlers: Create, list, view, update, and deactivate student profiles.

import pool from "../config/db.js";

const ALLOWED_COURSES = ["BCS", "BCA", "BSC"];
const ALLOWED_STUDY_YEARS = [
  "First Year",
  "Second Year",
  "Third Year",
  "Final Year"
];
const STUDY_YEAR_ALIASES = {
  "1": "First Year",
  "1st year": "First Year",
  "first year": "First Year",
  "2": "Second Year",
  "2nd year": "Second Year",
  "second year": "Second Year",
  "3": "Third Year",
  "3rd year": "Third Year",
  "third year": "Third Year",
  "4": "Final Year",
  "4th year": "Final Year",
  "final/last year": "Final Year",
  "final / last year": "Final Year",
  "final_year": "Final Year",
  "last year": "Final Year"
};
const STUDENT_PROFILE_FIELDS = [
  "full_name",
  "email",
  "phone_number",
  "prn_number",
  "roll_number",
  "department",
  "course",
  "study_year",
  "graduation_year",
  "cgpa",
  "backlog_count",
  "skills"
];

const isValidId = (value) => {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && !/^\d+$/.test(value.trim()))
  ) {
    return false;
  }
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 && id <= 4294967295;
};
const normalizeCourse = (value) =>
  typeof value === "string" && ALLOWED_COURSES.includes(value.trim().toUpperCase())
    ? value.trim().toUpperCase()
    : "";
const normalizeStudyYear = (value) =>
  typeof value === "string"
    ? STUDY_YEAR_ALIASES[value.trim().toLowerCase()] || ""
    : "";

const validateStudentFields = (fields, { creating = false } = {}) => {
  const normalized = {};
  const requiredFields = [
    "prn_number",
    "roll_number",
    "course",
    "study_year",
    "graduation_year",
    "cgpa"
  ];

  if (creating) {
    for (const field of requiredFields) {
      if (fields[field] === undefined || fields[field] === null || fields[field] === "") {
        return { error: `${field.replaceAll("_", " ")} is required` };
      }
    }
  }

  for (const field of Object.keys(fields)) {
    const value = fields[field];

    if (field === "full_name") {
      if (typeof value !== "string" || !value.trim() || value.trim().length > 100) {
        return { error: "Full name must be between 1 and 100 characters" };
      }
      normalized.full_name = value.trim();
    } else if (field === "email") {
      if (
        typeof value !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
      ) {
        return { error: "Enter a valid email address" };
      }
      normalized.email = value.trim().toLowerCase();
    } else if (field === "phone_number") {
      if (value !== null && (typeof value !== "string" || value.trim().length > 20)) {
        return { error: "Phone number must be 20 characters or fewer" };
      }
      normalized.phone_number = typeof value === "string" ? value.trim() || null : null;
    } else if (field === "prn_number" || field === "roll_number") {
      const maxLength = field === "prn_number" ? 50 : 30;
      if (typeof value !== "string" || !value.trim() || value.trim().length > maxLength) {
        return { error: `${field.replaceAll("_", " ")} must be between 1 and ${maxLength} characters` };
      }
      normalized[field] = value.trim();
    } else if (field === "department") {
      if (typeof value !== "string" || !value.trim() || value.trim().length > 100) {
        return { error: "Department must be between 1 and 100 characters" };
      }
      normalized.department = value.trim();
    } else if (field === "course") {
      normalized.course = normalizeCourse(value);
      if (!normalized.course) {
        return { error: "Course must be BCS, BCA, or BSC" };
      }
    } else if (field === "study_year") {
      normalized.study_year = normalizeStudyYear(value);
      if (!normalized.study_year) {
        return { error: `Study year must be ${ALLOWED_STUDY_YEARS.join(", ")}` };
      }
    } else if (field === "graduation_year") {
      const year = Number(value);
      if (
        (typeof value !== "number" && typeof value !== "string") ||
        String(value).trim() === "" ||
        !Number.isInteger(year) ||
        year < 1 ||
        year > 65535
      ) {
        return { error: "Graduation year must be a valid positive year" };
      }
      normalized.graduation_year = year;
    } else if (field === "cgpa") {
      const cgpa = Number(value);
      if (
        (typeof value !== "number" && typeof value !== "string") ||
        String(value).trim() === "" ||
        !Number.isFinite(cgpa) ||
        cgpa < 0 ||
        cgpa > 10
      ) {
        return { error: "CGPA must be between 0 and 10" };
      }
      normalized.cgpa = cgpa;
    } else if (field === "backlog_count") {
      const backlogCount = Number(value);
      if (
        (typeof value !== "number" && typeof value !== "string") ||
        String(value).trim() === "" ||
        !Number.isInteger(backlogCount) ||
        backlogCount < 0 ||
        backlogCount > 65535
      ) {
        return { error: "Backlog count must be a non-negative whole number" };
      }
      normalized.backlog_count = backlogCount;
    } else if (field === "skills") {
      if (value !== null && typeof value !== "string") {
        return { error: "Skills must be text" };
      }
      normalized.skills = value;
    }
  }

  return { data: normalized };
};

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
    const profileFields = {
      full_name: { maxLength: 100, required: true },
      phone_number: { maxLength: 20 },
      designation: { maxLength: 100 },
      department: { maxLength: 100 },
      employee_id: { maxLength: 50 }
    };
    const updates = [];
    const values = [];
    const body = req.body || {};
    const unsupportedField = Object.keys(body).find(
      (field) => !Object.prototype.hasOwnProperty.call(profileFields, field)
    );
    if (unsupportedField) {
      return res.status(400).json({
        success: false,
        message: `Unsupported admin profile field: ${unsupportedField}`
      });
    }

    for (const [field, rules] of Object.entries(profileFields)) {
      if (body[field] === undefined) continue;

      const value = body[field];
      if (rules.required && (typeof value !== "string" || !value.trim())) {
        return res.status(400).json({
          success: false,
          message: "Full name cannot be empty"
        });
      }
      if (
        value !== null &&
        (typeof value !== "string" || value.trim().length > rules.maxLength)
      ) {
        return res.status(400).json({
          success: false,
          message: `${field.replaceAll("_", " ")} must be ${rules.maxLength} characters or fewer`
        });
      }

      updates.push(`${field} = ?`);
      values.push(typeof value === "string" ? value.trim() || null : value);
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one profile field to update"
      });
    }

    if (body.full_name !== undefined) {
      updates.push("u.name = ?");
      values.push(body.full_name.trim());
    }

    const [admins] = await pool.execute(
      `SELECT id FROM admins WHERE user_id = ?`,
      [req.user.id]
    );
    if (!admins.length) {
      return res.status(404).json({
        success: false,
        message: "Admin profile not found"
      });
    }

    await pool.execute(
      `UPDATE admins a
       JOIN users u ON a.user_id = u.id
       SET ${updates.join(", ")}
       WHERE a.user_id = ?`,
      [...values, req.user.id]
    );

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

// Create a student profile for an existing student account.
export const createStudentProfile = async (req, res) => {
  try {
    const userId = Number(req.body?.user_id);
    if (!isValidId(userId)) {
      return res.status(400).json({
        success: false,
        message: "A valid student user_id is required"
      });
    }

    const profileFields = { ...(req.body || {}) };
    delete profileFields.user_id;
    const unsupportedField = Object.keys(profileFields).find(
      (field) => !STUDENT_PROFILE_FIELDS.includes(field) ||
        field === "full_name" ||
        field === "email"
    );
    if (unsupportedField) {
      return res.status(400).json({
        success: false,
        message: `Unsupported student profile field: ${unsupportedField}`
      });
    }
    const validation = validateStudentFields(profileFields, { creating: true });
    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    const [[studentUser]] = await pool.execute(
      `SELECT id, name, email, status
       FROM users
       WHERE id = ? AND role = 'STUDENT'`,
      [userId]
    );
    if (!studentUser) {
      return res.status(404).json({
        success: false,
        message: "Student account not found"
      });
    }
    if (studentUser.status !== "ACTIVE") {
      return res.status(409).json({
        success: false,
        message: "Student account is inactive"
      });
    }

    const data = validation.data;
    await pool.execute(
      `INSERT INTO students
       (user_id, full_name, email, phone_number, prn_number, roll_number,
        department, course, study_year, graduation_year, cgpa, backlog_count, skills)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        studentUser.id,
        studentUser.name,
        studentUser.email,
        data.phone_number ?? null,
        data.prn_number,
        data.roll_number,
        data.department ?? "Computer",
        data.course,
        data.study_year,
        data.graduation_year,
        data.cgpa,
        data.backlog_count ?? 0,
        data.skills ?? null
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
        message: "Student profile, PRN number, or roll number already exists"
      });
    }
    console.error("Create student profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create student profile"
    });
  }
};

// List student profiles for Admin management.
export const getStudents = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT s.*, u.status AS account_status
       FROM students s
       LEFT JOIN users u ON s.user_id = u.id
       ORDER BY s.created_at DESC`
    );
    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error("Get students error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to get students"
    });
  }
};

// Get one student profile by its profile ID.
export const getStudent = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Student ID must be a positive integer" });
    }

    const [rows] = await pool.execute(
      `SELECT s.*, u.status AS account_status
       FROM students s
       LEFT JOIN users u ON s.user_id = u.id
       WHERE s.id = ?`,
      [Number(req.params.id)]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: "Student profile not found" });
    }
    return res.json({ success: true, data: rows[0] });
  } catch (error) {
    console.error("Get student error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to get student"
    });
  }
};

// Update a student's profile and account name/email.
export const updateStudent = async (req, res) => {
  const connection = await pool.getConnection();
  let transactionStarted = false;
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Student ID must be a positive integer" });
    }

    const body = req.body || {};
    const unsupportedFields = Object.keys(body).filter(
      (field) => !STUDENT_PROFILE_FIELDS.includes(field)
    );
    if (unsupportedFields.length) {
      return res.status(400).json({
        success: false,
        message: `Unsupported student field: ${unsupportedFields[0]}`
      });
    }
    if (Object.keys(body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one student field to update"
      });
    }

    const validation = validateStudentFields(body);
    if (validation.error) {
      return res.status(400).json({ success: false, message: validation.error });
    }

    const [[student]] = await connection.execute(
      `SELECT id, user_id FROM students WHERE id = ?`,
      [Number(req.params.id)]
    );
    if (!student) {
      return res.status(404).json({ success: false, message: "Student profile not found" });
    }

    const data = validation.data;
    const studentUpdates = [];
    const studentValues = [];
    for (const field of [
      "phone_number",
      "prn_number",
      "roll_number",
      "department",
      "course",
      "study_year",
      "graduation_year",
      "cgpa",
      "backlog_count",
      "skills"
    ]) {
      if (data[field] !== undefined) {
        studentUpdates.push(`${field} = ?`);
        studentValues.push(data[field]);
      }
    }

    await connection.beginTransaction();
    transactionStarted = true;
    if (student.user_id && (data.full_name !== undefined || data.email !== undefined)) {
      const accountUpdates = [];
      const accountValues = [];
      if (data.full_name !== undefined) {
        accountUpdates.push("name = ?");
        accountValues.push(data.full_name);
        studentUpdates.push("full_name = ?");
        studentValues.push(data.full_name);
      }
      if (data.email !== undefined) {
        accountUpdates.push("email = ?");
        accountValues.push(data.email);
        studentUpdates.push("email = ?");
        studentValues.push(data.email);
      }
      await connection.execute(
        `UPDATE users SET ${accountUpdates.join(", ")} WHERE id = ?`,
        [...accountValues, student.user_id]
      );
    } else {
      if (data.full_name !== undefined) {
        studentUpdates.push("full_name = ?");
        studentValues.push(data.full_name);
      }
      if (data.email !== undefined) {
        studentUpdates.push("email = ?");
        studentValues.push(data.email);
      }
    }

    if (studentUpdates.length) {
      await connection.execute(
        `UPDATE students SET ${studentUpdates.join(", ")} WHERE id = ?`,
        [...studentValues, student.id]
      );
    }
    await connection.commit();
    transactionStarted = false;

    return res.json({ success: true, message: "Student updated successfully" });
  } catch (error) {
    if (transactionStarted) {
      await connection.rollback();
    }
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email, PRN number, or roll number is already in use"
      });
    }
    console.error("Update student error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update student"
    });
  } finally {
    connection.release();
  }
};

// Deactivate the authenticated Admin login without deleting its profile.
export const deactivateAdminAccount = async (req, res) => {
  try {
    const [result] = await pool.execute(
      `UPDATE users
       SET status = 'INACTIVE'
       WHERE id = ? AND role = 'ADMIN' AND status = 'ACTIVE'`,
      [req.user.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Active admin account not found"
      });
    }

    return res.json({
      success: true,
      message: "Admin account deactivated successfully"
    });
  } catch (error) {
    console.error("Deactivate admin account error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to deactivate admin account"
    });
  }
};

// Deactivate a student's login while retaining profile and placement records.
export const deactivateStudent = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Student ID must be a positive integer" });
    }

    const [[student]] = await pool.execute(
      `SELECT user_id FROM students WHERE id = ?`,
      [Number(req.params.id)]
    );
    if (!student) {
      return res.status(404).json({ success: false, message: "Student profile not found" });
    }
    if (!student.user_id) {
      return res.status(409).json({
        success: false,
        message: "Student profile has no linked account to deactivate"
      });
    }

    await pool.execute(
      `UPDATE users SET status = 'INACTIVE' WHERE id = ? AND role = 'STUDENT'`,
      [student.user_id]
    );
    return res.json({
      success: true,
      message: "Student account deactivated successfully"
    });
  } catch (error) {
    console.error("Deactivate student error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to deactivate student"
    });
  }
};
