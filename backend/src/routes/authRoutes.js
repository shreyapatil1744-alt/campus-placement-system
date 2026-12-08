// File: authRoutes.js
// Purpose: Defines authentication API endpoints for unified registration, login, and logout.
// Important functionality:
//   - POST /register: Registers Student, Admin, or Company accounts using the same endpoint.
//   - POST /login: Authenticates credentials and returns a signed JWT.
//   - POST /logout: Protected endpoint signaling the client to discard its stored JWT.

import express from "express";
import { login, register } from "../controllers/authController.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", authenticate, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Logout successful. Remove the token from the client."
    });
});

export default router;
