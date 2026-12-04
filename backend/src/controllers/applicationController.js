
import pool from "../config/db.js";

export const applyForJob = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { job_id } = req.body;

    if (!job_id) {
      return res.status(400).json({
        success: false,
        message: "Job ID is required"
      });
    }

    await connection.beginTransaction();

    // Get student profile
    const [students] = await connection.execute(
      `SELECT * FROM students WHERE user_id = ?`,
      [req.user.id]
    );

    if (!students.length) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Create your student profile first"
      });
    }

    // Get published job
    const [jobs] = await connection.execute(
      `SELECT j.*, c.approval_status
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       WHERE j.id = ?`,
      [job_id]
    );

    if (!jobs.length) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Job not found"
      });
    }

    const student = students[0];
    const job = jobs[0];

    if (
      job.status !== "PUBLISHED" ||
      job.approval_status !== "APPROVED" ||
      new Date(job.deadline) < new Date()
    ) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: "Job is closed or not available"
      });
    }

    // Eligibility checks
    const checks = [
      {
        rule: "CGPA",
        passed: Number(student.cgpa) >= Number(job.min_cgpa ?? 0)
      },
      {
        rule: "Backlogs",
        passed: Number(student.backlogs) <= Number(job.max_backlogs)
      }
    ];

    if (job.graduation_year) {
      checks.push({
        rule: "Graduation year",
        passed:
          Number(student.graduation_year) ===
          Number(job.graduation_year)
      });
    }

    const eligible = checks.every(check => check.passed);

    if (!eligible) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: "You are not eligible for this job",
        checks
      });
    }

    // Create application
    const [result] = await connection.execute(
      `INSERT INTO applications
       (student_id, job_id, resume_path, status, applied_at)
       VALUES (?, ?, ?, 'APPLIED', NOW())`,
      [
        student.id,
        job.id,
        student.resume_path
      ]
    );

    // Create notification
    await connection.execute(
      `INSERT INTO notifications
       (user_id, message, notification_type, reference_type, reference_id)
       VALUES (?, ?, 'APPLICATION', 'APPLICATION', ?)`,
      [
        req.user.id,
        "Your job application was submitted successfully",
        result.insertId
      ]
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      applicationId: result.insertId,
      checks
    });

  } catch (error) {
    await connection.rollback();

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job"
      });
    }

    res.status(500).json({
      success: false,
      message: "Application failed"
    });
  } finally {
    connection.release();
  }
};
