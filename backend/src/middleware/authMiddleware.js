// File: authMiddleware.js
// Purpose: Authentication and role-based authorization middleware for protected backend routes.
// Important functionality:
//   - authenticate(): Extracts and verifies the Bearer JWT from the Authorization header and attaches req.user.
//     Also checks the account is still active, so deactivated accounts cannot reuse existing tokens.
//   - authorize(...roles): Restricts route access to users whose req.user.role is in the allowed roles list.

import jwt from "jsonwebtoken";
import pool from "../config/db.js";

export const authenticate = async (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authorization token is required"
        });
    }

    let user;
    try {
        const token = authorization.slice("Bearer ".length);
        user = jwt.verify(token, process.env.JWT_SECRET);

        if (typeof user === "string" || !user.id) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }

    try {
        const [rows] = await pool.execute(
            `SELECT status FROM users WHERE id = ?`,
            [user.id]
        );
        if (!rows.length) {
            return res.status(401).json({
                success: false,
                message: "User account not found"
            });
        }
        if (rows[0].status !== "ACTIVE") {
            return res.status(403).json({
                success: false,
                message: "This account is not active"
            });
        }

        req.user = user;
        return next();
    } catch (error) {
        console.error("Authentication account check error:", error);
        return next(error);
    }
};

export const authorize = (...allowedRoles) => (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: "You do not have permission to perform this action"
        });
    }

    return next();
};
