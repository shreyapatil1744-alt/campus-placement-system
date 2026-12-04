
import express from "express";

import {
    register,
    login,
    getMe
} from "../controllers/authController.js";

import { authenticate } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", authenticate, getMe);

router.post("/logout", authenticate, (req, res) => {
    res.json({
        success: true,
        message: "Logout successful. Clear the token on the client."
    });
});

export default router;