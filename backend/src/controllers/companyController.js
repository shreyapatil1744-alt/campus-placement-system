// File: companyController.js
// Purpose: Handles Company profile management and Admin company approval workflows.
// Important functionality:
//   - saveCompanyProfile(): Creates or updates the authenticated Company's profile.
//   - getMyCompany(): Returns the logged-in company's stored profile.
//   - getCompanies(): Lists all registered companies for Admin review.
//   - approveCompany(): Allows Admin to approve or reject a company and records approved_by.
//   - deactivateCompanyAccount(): Disables a Company login without deleting related records.

import pool from "../config/db.js";

const OPTIONAL_TEXT_FIELDS = {
  contact_person: 100,
  phone_number: 20,
  website: 255,
  industry: 100,
  address: 255
};

// Company submits or updates its profile details.
export const saveCompanyProfile = async (req, res) => {
  try {
    const body = req.body || {};
    const allowedFields = [
      "company_name",
      "contact_person",
      "phone_number",
      "website",
      "industry",
      "address",
      "description"
    ];
    const unsupportedField = Object.keys(body).find(
      (field) => !allowedFields.includes(field)
    );
    if (unsupportedField) {
      return res.status(400).json({
        success: false,
        message: `Unsupported company profile field: ${unsupportedField}`
      });
    }

    const {
      company_name,
      website,
      industry,
      address,
      description,
      phone_number,
      contact_person
    } = body;

    if (
      typeof company_name !== "string" ||
      !company_name.trim() ||
      company_name.trim().length > 150
    ) {
      return res.status(400).json({
        success: false,
        message: "Company name must be between 1 and 150 characters"
      });
    }

    const optionalFields = {
      contact_person,
      phone_number,
      website,
      industry,
      address
    };
    const cleanOptionalFields = {};
    for (const [field, value] of Object.entries(optionalFields)) {
      if (value === undefined || value === null || value === "") {
        cleanOptionalFields[field] = null;
        continue;
      }
      if (
        typeof value !== "string" ||
        value.trim().length > OPTIONAL_TEXT_FIELDS[field]
      ) {
        return res.status(400).json({
          success: false,
          message: `${field.replaceAll("_", " ")} must be text with at most ${OPTIONAL_TEXT_FIELDS[field]} characters`
        });
      }
      cleanOptionalFields[field] = value.trim() || null;
    }

    if (cleanOptionalFields.website) {
      try {
        const websiteUrl = new URL(cleanOptionalFields.website);
        if (
          !["http:", "https:"].includes(websiteUrl.protocol) ||
          !websiteUrl.hostname
        ) {
          throw new Error("Invalid company website");
        }
      } catch {
        return res.status(400).json({
          success: false,
          message: "Website must be a valid HTTP or HTTPS URL"
        });
      }
    }

    if (description !== undefined && description !== null && typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Description must be text"
      });
    }
    if (typeof description === "string" && description.length > 65535) {
      return res.status(400).json({
        success: false,
        message: "Description must be 65,535 characters or fewer"
      });
    }

    const [[user]] = await pool.execute(
      `SELECT name, email, status FROM users WHERE id = ? AND role = 'COMPANY'`,
      [req.user.id]
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found"
      });
    }

    const [result] = await pool.execute(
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
        cleanOptionalFields.contact_person || user.name,
        cleanOptionalFields.phone_number,
        cleanOptionalFields.website,
        cleanOptionalFields.industry,
        cleanOptionalFields.address,
        description?.trim() || null
      ]
    );

    return res.status(result.affectedRows === 1 ? 201 : 200).json({
      success: true,
      message: "Company details saved for Admin approval"
    });
  } catch (error) {
    console.error("Save company profile error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save company profile"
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

// Deactivate the authenticated Company's login while retaining its data.
export const deactivateCompanyAccount = async (req, res) => {
  try {
    const [result] = await pool.execute(
      `UPDATE users
       SET status = 'INACTIVE'
       WHERE id = ? AND role = 'COMPANY' AND status = 'ACTIVE'`,
      [req.user.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Active company account not found"
      });
    }

    return res.json({
      success: true,
      message: "Company account deactivated successfully"
    });
  } catch (error) {
    console.error("Deactivate company account error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to deactivate company account"
    });
  }
};
