
import pool from "../config/db.js";

// Recruiter submits company details
export const createCompany = async (req, res) => {
  try {
    const { company_name, website, industry, description } = req.body;

    if (!company_name) {
      return res.status(400).json({
        success: false,
        message: "Company name is required"
      });
    }

    await pool.execute(
      `INSERT INTO companies
       (user_id, company_name, website, industry, description)
       VALUES (?, ?, ?, ?, ?)`,
      [
        req.user.id,
        company_name,
        website ?? null,
        industry ?? null,
        description ?? null
      ]
    );

    res.status(201).json({
      success: true,
      message: "Company submitted for TPO approval"
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Company profile already exists"
      });
    }

    res.status(500).json({
      success: false,
      message: "Company registration failed"
    });
  }
};

// TPO views companies
export const getCompanies = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.*, u.name, u.email
       FROM companies c
       JOIN users u ON c.user_id = u.id
       ORDER BY c.created_at DESC`
    );

    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to get companies"
    });
  }
};

// TPO approves or rejects company
export const approveCompany = async (req, res) => {
  try {
    const { decision } = req.body;

    if (!["APPROVED", "REJECTED"].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Decision must be APPROVED or REJECTED"
      });
    }

    const [result] = await pool.execute(
      `UPDATE companies
       SET approval_status = ?
       WHERE id = ?`,
      [decision, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Company not found"
      });
    }

    res.json({
      success: true,
      message: `Company ${decision.toLowerCase()} successfully`
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Company approval failed"
    });
  }
};
