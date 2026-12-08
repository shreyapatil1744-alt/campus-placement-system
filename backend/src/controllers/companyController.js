// File: companyController.js
// Purpose: Handles Company profile management and Admin company approval workflows.
// Important functionality:
//   - createCompany() & updateMyCompany(): Stores and updates all company details in the separate companies table.
//   - getMyCompany(): Returns the logged-in company's stored profile.
//   - getCompanies(): Lists all registered companies for Admin review.
//   - approveCompany(): Allows Admin to approve or reject a company and records approved_by.

import pool from "../config/db.js";

// Company submits or updates its profile details
export const createCompany = async (req, res) => {
  try {
    const {
      company_name,
      website,
      industry,
      address,
      description,
      phone_number,
      contact_person
    } = req.body || {};

    if (!company_name || !company_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Company name is required"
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
      `INSERT INTO companies
       (user_id, company_name, email, contact_person, phone_number, website, industry, address, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         company_name = VALUES(company_name),
         contact_person = COALESCE(VALUES(contact_person), contact_person),
         phone_number = COALESCE(VALUES(phone_number), phone_number),
         website = COALESCE(VALUES(website), website),
         industry = COALESCE(VALUES(industry), industry),
         address = COALESCE(VALUES(address), address),
         description = COALESCE(VALUES(description), description)`,
      [
        req.user.id,
        company_name.trim(),
        user.email,
        contact_person?.trim() || user.name,
        phone_number ?? null,
        website ?? null,
        industry ?? null,
        address ?? null,
        description ?? null
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Company details saved for Admin approval"
    });
  } catch (error) {
    console.error("Create/update company error:", error);
    return res.status(500).json({
      success: false,
      message: "Company registration failed"
    });
  }
};

// Company gets its own profile
export const getMyCompany = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.*, u.name AS account_name, u.status AS account_status
       FROM companies c
       JOIN users u ON c.user_id = u.id
       WHERE c.user_id = ?`,
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found"
      });
    }

    return res.json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error("Get own company error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load company profile"
    });
  }
};

// Admin views all companies
export const getCompanies = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT c.*, u.name, u.email AS account_email
       FROM companies c
       JOIN users u ON c.user_id = u.id
       ORDER BY c.created_at DESC`
    );

    return res.json({ success: true, data: rows });
  } catch (error) {
    console.error("Get companies error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to get companies"
    });
  }
};

// Admin approves or rejects a company
export const approveCompany = async (req, res) => {
  try {
    const rawDecision = req.body?.decision || req.body?.status;
    const decision =
      typeof rawDecision === "string" ? rawDecision.trim().toUpperCase() : "";

    if (!["APPROVED", "REJECTED"].includes(decision)) {
      return res.status(400).json({
        success: false,
        message: "Decision must be APPROVED or REJECTED"
      });
    }

    const [[admin]] = await pool.execute(
      `SELECT id FROM admins WHERE user_id = ?`,
      [req.user.id]
    );

    const [result] = await pool.execute(
      `UPDATE companies
       SET approval_status = ?,
           approved_by = ?
       WHERE id = ?`,
      [decision, admin?.id ?? null, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Company not found"
      });
    }

    return res.json({
      success: true,
      message: `Company ${decision.toLowerCase()} successfully`
    });
  } catch (error) {
    console.error("Approve company error:", error);
    return res.status(500).json({
      success: false,
      message: "Company approval failed"
    });
  }
};
