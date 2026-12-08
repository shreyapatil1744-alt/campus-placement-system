
// File: Jobs.jsx
// Purpose: Displays published job openings and lets authenticated Students apply.
// Important functionality:
//   - Fetches available jobs from GET /jobs and submits applications via POST /applications.

import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/jobs")
      .then(result => setJobs(result.data || []))
      .catch(err => setError(err.message));
  }, []);

  const apply = async id => {
    setMessage("");
    setError("");

    try {
      const result = await apiRequest("/applications", {
        method: "POST",
        body: JSON.stringify({ job_id: id })
      });
      setMessage(result.message || "Application submitted successfully");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page">
      <h1>Available Jobs</h1>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <div className="jobs-grid">
        {jobs.map(job => (
          <div className="job-card" key={job.id}>
            <h2>{job.job_title}</h2>
            <h3>{job.company_name}</h3>
            <p>Location: {job.location || "Not specified"}</p>
            <p>Package: {job.package || "Not specified"}</p>
            <p>Deadline: {job.application_deadline || "Not specified"}</p>
            <button onClick={() => apply(job.id)}>Apply Now</button>
          </div>
        ))}
      </div>

      {jobs.length === 0 && <p>No published jobs available.</p>}
    </main>
  );
}
