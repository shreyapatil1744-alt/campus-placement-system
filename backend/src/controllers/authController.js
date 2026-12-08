// File: authController.js
// Purpose: Handles unified user registration and login for Student, Admin, and Company accounts.
// Important functionality:
//   - register(): Validates credentials and role (STUDENT, ADMIN, COMPANY), hashes password, creates the user
//     plus initial Admin/Company records in their separate tables, and returns a signed JWT token.
//   - login(): Verifies email/password against stored hash, checks account status, and returns a signed JWT token.

import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const ALLOWED_ROLES = ["STUDENT", "ADMIN", "COMPANY"];

const createToken = (user) => {
    if (
        !process.env.JWT_SECRET ||
        process.env.JWT_SECRET === "replace_with_a_long_random_secret"
    ) {
        throw new Error("Set a private JWT_SECRET in the .env file");
    }

    return jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );
};

export const register = async (req, res, next) => {
    const connection = await db.getConnection();

    try {
        const { name, email, password, role } = req.body || {};
        const cleanName = typeof name === "string" ? name.trim() : "";
        const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
        const selectedRole =
            typeof role === "string" && role.trim()
                ? role.trim().toUpperCase()
                : "STUDENT";

        if (!cleanName || !cleanEmail || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Name, email, and password are required"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        if (!ALLOWED_ROLES.includes(selectedRole)) {
            return res.status(400).json({
                success: false,
                message: "Role must be STUDENT, ADMIN, or COMPANY"
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        await connection.beginTransaction();

        const [result] = await connection.execute(
            `INSERT INTO users (name, email, password_hash, role, status)
             VALUES (?, ?, ?, ?, 'ACTIVE')`,
            [cleanName, cleanEmail, passwordHash, selectedRole]
        );

        const userId = result.insertId;

        if (selectedRole === "ADMIN") {
            await connection.execute(
                `INSERT INTO admins (user_id, full_name, email)
                 VALUES (?, ?, ?)`,
                [userId, cleanName, cleanEmail]
            );
        } else if (selectedRole === "COMPANY") {
            await connection.execute(
                `INSERT INTO companies (user_id, company_name, email, contact_person, approval_status)
                 VALUES (?, ?, ?, ?, 'PENDING')`,
                [userId, cleanName, cleanEmail, cleanName]
            );
        }

        await connection.commit();

        const userPayload = {
            id: userId,
            name: cleanName,
            email: cleanEmail,
            role: selectedRole
        };
        const token = createToken(userPayload);

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            data: {
                ...userPayload,
                token,
                user: userPayload
            }
        });
    } catch (error) {
        await connection.rollback();

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        return next(error);
    } finally {
        connection.release();
    }
};

export const login = async (req, res, next) => {
    try {
        const { email, password } = req.body || {};
        const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

        if (!cleanEmail || typeof password !== "string" || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        const [users] = await db.execute(
            `SELECT id, name, email, password_hash, role, status
             FROM users
             WHERE email = ?`,
            [cleanEmail]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const user = users[0];
        const passwordMatches = await bcrypt.compare(password, user.password_hash);

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (user.status !== "ACTIVE") {
            return res.status(403).json({
                success: false,
                message: "This account is not active"
            });
        }

        const token = createToken({ id: user.id, role: user.role });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: {
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            }
        });
    } catch (error) {
        return next(error);
    }
};
