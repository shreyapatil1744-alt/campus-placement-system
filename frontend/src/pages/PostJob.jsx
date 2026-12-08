
// File: PostJob.jsx
// Purpose: Allows approved Company accounts to submit new job openings for Admin approval.
// Important functionality:
//   - Collects job title, description, location, package, eligibility criteria, and deadline and sends POST /jobs.

import { useState } from "react";
import { apiRequest } from "../services/api";

export default function PostJob() {
  const [form, setForm] = useState({
    job_title: "",
    description: "",
    location: "",
    package: "",
    min_cgpa: "",
    max_backlogs: "",
    graduation_year: "",
    application_deadline: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const change = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async e => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const result = await apiRequest("/jobs", {
        method: "POST",
        body: JSON.stringify(form)
      });
      setMessage(result.message || "Job submitted for approval");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page">
      <h1>Post a New Job</h1>
      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <form className="form-card" onSubmit={submit}>
        {Object.keys(form).map(field => (
          <div key={field}>
            <label>{field.replaceAll("_", " ")}</label>
            <input
              name={field}
              value={form[field]}
              onChange={change}
              required={["job_title", "description"].includes(field)}
            />
          </div>
        ))}
        <button>Submit Job</button>
      </form>
    </main>
  );
}
