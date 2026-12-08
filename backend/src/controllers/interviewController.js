// File: interviewController.js
// Purpose: Manages interview scheduling, updates, student interview listings, and interview results.
// Important functionality:
//   - scheduleInterview(): Lets COMPANY or ADMIN schedule an interview and notify the student.
//   - getMyInterviews(): Lists scheduled interviews for the logged-in STUDENT.
//   - updateInterview() & addInterviewResult(): Updates interview details or records pass/fail results.

import pool from "../config/db.js";

// Schedule an interview for an application
export const scheduleInterview = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      round_name,
      interview_date,
      mode,
      location_or_link,
      instructions
    } = req.body || {};

    if (!round_name || !interview_date || !mode) {
      return res.status(400).json({
        success: false,
        message: "Round name, date and mode are required"
      });
    }

    if (!["ONLINE", "OFFLINE", "TELEPHONIC"].includes(mode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview mode"
      });
    }

    const [applications] = await pool.execute(
      `SELECT a.id, a.student_id, a.status, c.user_id AS company_user_id
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       WHERE a.id = ?`,
      [id]
    );

    if (!applications.length) {
      return res.status(404).json({
        success: false,
        message: "Application not found"
      });
    }

    const application = applications[0];

    if (
      req.user.role === "COMPANY" &&
      Number(application.company_user_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot schedule an interview for this application"
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO interviews
       (application_id, round_name, interview_date, mode,
        location_or_link, instructions, status)
       VALUES (?, ?, ?, ?, ?, ?, 'SCHEDULED')`,
      [
        id,
        round_name,
        interview_date,
        mode,
        location_or_link || null,
        instructions || null
      ]
    );

    await pool.execute(
      `UPDATE applications
       SET status = 'INTERVIEW_SCHEDULED'
       WHERE id = ?`,
      [id]
    );

    await pool.execute(
      `INSERT INTO notifications
       (user_id, message, notification_type, reference_type, reference_id)
       SELECT user_id, ?, 'INTERVIEW', 'INTERVIEW', ?
       FROM users
       WHERE id = (
         SELECT user_id FROM students WHERE id = ?
       )`,
      [
        `Your ${round_name} interview has been scheduled for ${interview_date}.`,
        result.insertId,
        application.student_id
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Interview scheduled successfully",
      data: { interviewId: result.insertId }
    });
  } catch (error) {
    console.error("Schedule interview error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to schedule interview"
    });
  }
};

// Student views their own interviews
export const getMyInterviews = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT i.*, a.id AS application_id,
              j.job_title, c.company_name
       FROM interviews i
       JOIN applications a ON i.application_id = a.id
       JOIN students s ON a.student_id = s.id
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       WHERE s.user_id = ?
       ORDER BY i.interview_date ASC`,
      [req.user.id]
    );

    return res.status(200).json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error("Get interviews error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch interviews"
    });
  }
};

// Company or Admin updates an interview
export const updateInterview = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      round_name,
      interview_date,
      mode,
      location_or_link,
      instructions,
      status
    } = req.body || {};

    const [rows] = await pool.execute(
      `SELECT i.id, c.user_id AS company_user_id
       FROM interviews i
       JOIN applications a ON i.application_id = a.id
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       WHERE i.id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Interview not found"
      });
    }

    if (
      req.user.role === "COMPANY" &&
      Number(rows[0].company_user_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this interview"
      });
    }

    if (mode && !["ONLINE", "OFFLINE", "TELEPHONIC"].includes(mode)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview mode"
      });
    }

    if (
      status &&
      !["SCHEDULED", "RESCHEDULED", "CANCELLED", "COMPLETED"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview status"
      });
    }

    await pool.execute(
      `UPDATE interviews
       SET round_name = COALESCE(?, round_name),
           interview_date = COALESCE(?, interview_date),
           mode = COALESCE(?, mode),
           location_or_link = COALESCE(?, location_or_link),
           instructions = COALESCE(?, instructions),
           status = COALESCE(?, status)
       WHERE id = ?`,
      [
        round_name || null,
        interview_date || null,
        mode || null,
        location_or_link ?? null,
        instructions ?? null,
        status || null,
        id
      ]
    );

    return res.status(200).json({
      success: true,
      message: "Interview updated successfully"
    });
  } catch (error) {
    console.error("Update interview error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update interview"
    });
  }
};

// Add or update interview result
export const addInterviewResult = async (req, res) => {
  try {
    const { id } = req.params;
    const { result, feedback } = req.body || {};

    if (!["PENDING", "PASSED", "FAILED", "ON_HOLD"].includes(result)) {
      return res.status(400).json({
        success: false,
        message: "Invalid interview result"
      });
    }

    const [rows] = await pool.execute(
      `SELECT i.id, i.application_id, a.student_id,
              c.user_id AS company_user_id
       FROM interviews i
       JOIN applications a ON i.application_id = a.id
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       WHERE i.id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Interview not found"
      });
    }

    const interview = rows[0];

    if (
      req.user.role === "COMPANY" &&
      Number(interview.company_user_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this result"
      });
    }

    await pool.execute(
      `INSERT INTO interview_results
       (interview_id, result, feedback, updated_by)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
       result = VALUES(result),
       feedback = VALUES(feedback),
       updated_by = VALUES(updated_by),
       updated_at = CURRENT_TIMESTAMP`,
      [id, result, feedback || null, req.user.id]
    );

    await pool.execute(
      `UPDATE interviews SET status = 'COMPLETED' WHERE id = ?`,
      [id]
    );

    await pool.execute(
      `INSERT INTO notifications
       (user_id, message, notification_type, reference_type, reference_id)
       SELECT user_id, ?, 'RESULT', 'INTERVIEW', ?
       FROM users
       WHERE id = (
         SELECT user_id FROM students WHERE id = ?
       )`,
      [
        `Your interview result has been updated to ${result}.`,
        id,
        interview.student_id
      ]
    );

    return res.status(200).json({
      success: true,
      message: "Interview result saved successfully"
    });
  } catch (error) {
    console.error("Interview result error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save interview result"
    });
  }
};
