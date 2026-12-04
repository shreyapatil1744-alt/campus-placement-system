
import pool from "../config/db.js";

export const uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a PDF resume"
      });
    }

    const resumePath = req.file.filename;

    const [result] = await pool.execute(
      `UPDATE students
       SET resume_path = ?
       WHERE user_id = ?`,
      [resumePath, req.user.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Create your student profile first"
      });
    }

    res.json({
      success: true,
      message: "Resume uploaded successfully",
      resume: resumePath
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Resume upload failed"
    });
  }
};
