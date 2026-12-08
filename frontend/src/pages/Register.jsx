// File: Register.jsx
// Purpose: Registration page for creating Student, Admin, and Company accounts via the shared API.
// Important functionality:
//   - Submits name, email, password, and selected role (STUDENT, ADMIN, COMPANY) to POST /api/auth/register.
//   - Stores the returned JWT token via AuthContext and redirects to the role dashboard.

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "STUDENT"
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const change = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async e => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const result = await register(form);
      setMessage(result.message || "Registration successful");
      const hasToken = Boolean(result?.token || result?.data?.token);
      setTimeout(() => navigate(hasToken ? "/dashboard" : "/login"), 1000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h1>Create Account</h1>

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        <label>Full Name</label>
        <input name="name" value={form.name} onChange={change} required />

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={change}
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          value={form.password}
          onChange={change}
          required
        />

        <label>Register As</label>
        <select name="role" value={form.role} onChange={change}>
          <option value="STUDENT">Student</option>
          <option value="ADMIN">Admin</option>
          <option value="COMPANY">Company</option>
        </select>

        <button type="submit">Register</button>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}
