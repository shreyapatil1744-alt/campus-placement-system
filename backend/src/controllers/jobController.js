// File: jobController.js
// Purpose: Handles job posting by approved companies, Admin job approval, and job listing.
// Important functionality:
//   - createJob(): Lets approved COMPANY accounts submit job postings for Admin approval.
//   - approveJob(): Lets ADMIN approve (publish) or reject pending job postings.
//   - getJobs(): Lists all jobs for ADMIN, or published active jobs for students and companies.

import pool from "../config/db.js";

// Company creates a job
export const createJob = async (req, res) => {
  try {
    const {
      job_title,
      description,
      location,
      job_type,
      salary_lpa,
      package: salaryPackage,
      min_cgpa,
      max_backlogs,
      graduation_year,
      deadline,
      application_deadline
    } = req.body || {};

    const resolvedDeadline = deadline || application_deadline;
    const resolvedSalary = salary_lpa ?? salaryPackage ?? null;

    if (!job_title || !description || !resolvedDeadline) {
      return res.status(400).json({
        success: false,
        message: "Job title, description and deadline are required"
      });
    }

    // Check whether company is approved
    const [companies] = await pool.execute(
      `SELECT id FROM companies
       WHERE user_id = ? AND approval_status = 'APPROVED'`,
      [req.user.id]
    );

    if (!companies.length) {
      return res.status(403).json({
        success: false,
        message: "Your company must be approved before posting jobs"
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO jobs
       (company_id, job_title, description, location, job_type,
        salary_lpa, min_cgpa, max_backlogs, graduation_year,
        deadline, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_APPROVAL')`,
      [
        companies[0].id,
        job_title,
        description,
        location || null,
        job_type || null,
        resolvedSalary !== "" && resolvedSalary !== null ? Number(resolvedSalary) : null,
        min_cgpa !== undefined && min_cgpa !== "" ? Number(min_cgpa) : null,
        max_backlogs !== undefined && max_backlogs !== "" ? Number(max_backlogs) : 0,
        graduation_year ? Number(graduation_year) : null,
        resolvedDeadline
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Job submitted for Admin approval",
      jobId: result.insertId
    });
  } catch (error) {
    console.error("Create job error:", error);
    return res.status(500).json({
      success: false,
      message: "Job creation failed"
    });
  }
};

// Admin approves or rejects a job
export const approveJob = async (req, res) => {
  try {
    const rawDecision = req.body?.decision || req.body?.status;
    let decision =
      typeof rawDecision === "string" ? rawDecision.trim().toUpperCase() : "";

    if (decision === "APPROVED") {
      decision = "PUBLISHED";
    }

    if (!["PUBLISHED", "REJECTED"].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Decision must be PUBLISHED (or APPROVED) or REJECTED"
      });
    }

    const [result] = await pool.execute(
      `UPDATE jobs
       SET status = ?
       WHERE id = ? AND status = 'PENDING_APPROVAL'`,
      [decision, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Pending job not found"
      });
    }

    return res.json({
      success: true,
      message: "Job approval updated"
    });
  } catch (error) {
    console.error("Approve job error:", error);
    return res.status(500).json({
      success: false,
      message: "Job approval failed"
    });
  }
};

// List jobs
export const getJobs = async (req, res) => {
  try {
    if (req.user?.role === "ADMIN") {
      const [rows] = await pool.execute(
        `SELECT j.*, j.salary_lpa AS package, j.deadline AS application_deadline, c.company_name
         FROM jobs j
         JOIN companies c ON j.company_id = c.id
         ORDER BY j.created_at DESC`
      );
      return res.json({ success: true, data: rows });
    }

    const [rows] = await pool.execute(
      `SELECT j.*, j.salary_lpa AS package, j.deadline AS application_deadline, c.company_name
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       WHERE j.status = 'PUBLISHED'
         AND c.approval_status = 'APPROVED'
         AND j.deadline >= NOW()
       ORDER BY j.created_at DESC`
    );

    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error("Get jobs error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to get jobs"
    });
  }
};
