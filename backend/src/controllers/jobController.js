
import pool from "../config/db.js";

// Recruiter creates a job
export const createJob = async (req, res) => {
  try {
    const {
      job_title,
      description,
      location,
      job_type,
      salary_lpa,
      min_cgpa,
      max_backlogs,
      graduation_year,
      deadline
    } = req.body;

    if (!job_title || !description || !deadline) {
      return res.status(400).json({
        success: false,
        message: "Job title, description and deadline are required"
      });
    }

    // Check whether recruiter has an approved company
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
        location ?? null,
        job_type ?? null,
        salary_lpa ?? null,
        min_cgpa ?? null,
        max_backlogs ?? 0,
        graduation_year ?? null,
        deadline
      ]
    );

    res.status(201).json({
      success: true,
      message: "Job submitted for TPO approval",
      jobId: result.insertId
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Job creation failed"
    });
  }
};

// TPO approves or rejects a job
export const approveJob = async (req, res) => {
  try {
    const { decision } = req.body;

    if (!["PUBLISHED", "REJECTED"].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Decision must be PUBLISHED or REJECTED"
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

    res.json({
      success: true,
      message: "Job approval updated"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Job approval failed"
    });
  }
};

// List published jobs
export const getJobs = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT j.*, c.company_name
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       WHERE j.status = 'PUBLISHED'
         AND c.approval_status = 'APPROVED'
         AND j.deadline >= NOW()
       ORDER BY j.created_at DESC`
    );

    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to get jobs"
    });
  }
};
