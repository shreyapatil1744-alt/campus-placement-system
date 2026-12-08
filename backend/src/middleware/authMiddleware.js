// File: authMiddleware.js
// Purpose: Authentication and role-based authorization middleware for protected backend routes.
// Important functionality:
//   - authenticate(): Extracts and verifies the Bearer JWT from the Authorization header and attaches req.user.
//   - authorize(...roles): Restricts route access to users whose req.user.role is in the allowed roles list.

import jwt from "jsonwebtoken";

export const authenticate = (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authorization token is required"
        });
    }

    try {
        const token = authorization.slice("Bearer ".length);
        const user = jwt.verify(token, process.env.JWT_SECRET);

        if (typeof user === "string" || !user.id) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        req.user = user;
        return next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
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
