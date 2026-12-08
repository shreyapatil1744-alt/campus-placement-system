// Loads database settings from the local .env file.
// Creates a reusable MySQL connection pool for application queries.
// Import this file wherever the backend needs to read or write database data.
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

dotenv.config({ path: fileURLToPath(new URL("../../.env", import.meta.url)) });

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // Keep this password-handshake option limited to local development.
    allowPublicKeyRetrieval:
        process.env.DB_HOST === "localhost" ||
        process.env.DB_HOST === "127.0.0.1",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export default db;
