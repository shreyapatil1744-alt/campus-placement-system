// File: upload.js
// Purpose: Configures Multer disk storage and PDF validation for student resume uploads.
// Important functionality:
//   - Stores uploaded PDFs in backend/uploads with randomized UUID filenames.
//   - Enforces PDF-only file filter and a 2 MB maximum file size limit.

import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "node:url";

const uploadPath = fileURLToPath(new URL("../../uploads/", import.meta.url));

fs.mkdirSync(uploadPath, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const filename = crypto.randomUUID() + ".pdf";
    cb(null, filename);
  }
});

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype === "application/pdf" &&
    path.extname(file.originalname).toLowerCase() === ".pdf"
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF resumes are allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 2 * 1024 * 1024
  }
});

export default upload;
