// File: dashboardController.js
// Purpose: Aggregates summary metrics and recent activity for Student, Company, and Admin dashboards.
// Important functionality:
//   - getStudentDashboard(): Returns application counts, upcoming interviews, and recent applications (or empty summary before profile creation).
//   - getCompanyDashboard(): Returns company approval status, job counts, and applicant summary.
//   - getAdminDashboard(): Returns overall user, company, job, and application counts for placement admins.

import pool from "../config/db.js";

// Student dashboard
export const getStudentDashboard = async (req, res) => {
  try {
    const [[student]] = await pool.execute(
      `SELECT id FROM students WHERE user_id = ?`,
      [req.user.id]
    );

    if (!student) {
      return res.status(200).json({
        success: true,
        data: {
          profileCompleted: false,
          applicationSummary: {
            totalApplications: 0,
            applied: 0,
            shortlisted: 0,
            interviews: 0,
            selected: 0,
            notSelected: 0
          },
          upcomingInterviews: [],
          recentApplications: []
        }
      });
    }

    const [applicationCounts] = await pool.execute(
      `SELECT
         COUNT(*) AS totalApplications,
         SUM(status = 'APPLIED') AS applied,
         SUM(status = 'SHORTLISTED') AS shortlisted,
         SUM(status = 'INTERVIEW_SCHEDULED') AS interviews,
         SUM(status = 'SELECTED') AS selected,
         SUM(status IN ('REJECTED', 'NOT_SELECTED')) AS notSelected
       FROM applications
       WHERE student_id = ?`,
      [student.id]
    );

    const [upcomingInterviews] = await pool.execute(
      `SELECT i.id, i.round_name, i.interview_date,
              i.mode, i.location_or_link, i.status,
              j.job_title, c.company_name
       FROM interviews i
       JOIN applications a ON i.application_id = a.id
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       WHERE a.student_id = ?
         AND i.interview_date >= NOW()
         AND i.status IN ('SCHEDULED', 'RESCHEDULED')
       ORDER BY i.interview_date ASC
       LIMIT 5`,
      [student.id]
    );

    const [recentApplications] = await pool.execute(
      `SELECT a.id, a.status, a.applied_at,
              j.job_title, c.company_name
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       WHERE a.student_id = ?
       ORDER BY a.applied_at DESC
       LIMIT 5`,
      [student.id]
    );

    return res.status(200).json({
      success: true,
      data: {
        profileCompleted: true,
        applicationSummary: applicationCounts[0],
        upcomingInterviews,
        recentApplications
      }
    });
  } catch (error) {
    console.error("Student dashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load student dashboard"
    });
  }
};

// Company dashboard
export const getCompanyDashboard = async (req, res) => {
  try {
    const [[company]] = await pool.execute(
      `SELECT id, company_name, approval_status
       FROM companies
       WHERE user_id = ?`,
      [req.user.id]
    );

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company profile not found"
      });
    }

    const [jobCounts] = await pool.execute(
      `SELECT
         COUNT(*) AS totalJobs,
         SUM(status = 'PUBLISHED') AS publishedJobs,
         SUM(status = 'PENDING_APPROVAL') AS pendingJobs
       FROM jobs
       WHERE company_id = ?`,
      [company.id]
    );

    const [applicationCounts] = await pool.execute(
      `SELECT
         COUNT(a.id) AS totalApplications,
         SUM(a.status = 'SHORTLISTED') AS shortlisted,
         SUM(a.status = 'INTERVIEW_SCHEDULED') AS interviews,
         SUM(a.status = 'SELECTED') AS selected
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       WHERE j.company_id = ?`,
      [company.id]
    );

    const [recentApplications] = await pool.execute(
      `SELECT a.id, a.status, a.applied_at,
              u.name AS student_name,
              j.job_title
       FROM applications a
       JOIN students s ON a.student_id = s.id
       JOIN users u ON s.user_id = u.id
       JOIN jobs j ON a.job_id = j.id
       WHERE j.company_id = ?
       ORDER BY a.applied_at DESC
       LIMIT 5`,
      [company.id]
    );

    return res.status(200).json({
      success: true,
      data: {
        company,
        jobSummary: jobCounts[0],
        applicationSummary: applicationCounts[0],
        recentApplications
      }
    });
  } catch (error) {
    console.error("Company dashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load company dashboard"
    });
  }
};

// Admin dashboard
export const getAdminDashboard = async (req, res) => {
  try {
    const [[users]] = await pool.execute(
      `SELECT
         SUM(role = 'STUDENT') AS totalStudents,
         SUM(role = 'COMPANY') AS totalCompanyAccounts,
         SUM(role = 'ADMIN') AS totalAdmins
       FROM users
       WHERE status = 'ACTIVE'`
    );

    const [[companies]] = await pool.execute(
      `SELECT
         COUNT(*) AS totalCompanies,
         SUM(approval_status = 'PENDING') AS pendingCompanies,
         SUM(approval_status = 'APPROVED') AS approvedCompanies
       FROM companies`
    );

    const [[jobs]] = await pool.execute(
      `SELECT
         COUNT(*) AS totalJobs,
         SUM(status = 'PUBLISHED') AS publishedJobs,
         SUM(status = 'PENDING_APPROVAL') AS pendingJobs
       FROM jobs`
    );

    const [[applications]] = await pool.execute(
      `SELECT
         COUNT(*) AS totalApplications,
         SUM(status = 'SELECTED') AS selectedStudents,
         SUM(status = 'INTERVIEW_SCHEDULED') AS interviewScheduled
       FROM applications`
    );

    return res.status(200).json({
      success: true,
      data: {
        users,
        companies,
        jobs,
        applications
      }
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to load admin dashboard"
    });
  }
};
