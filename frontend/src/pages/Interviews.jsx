
// File: Interviews.jsx
// Purpose: Displays scheduled interview rounds for the logged-in Student.
// Important functionality:
//   - Fetches interview details from GET /interviews/me and links to online interview rooms when provided.

import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function Interviews() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/interviews/me")
      .then(result => setItems(result.data || []))
      .catch(err => setError(err.message));
  }, []);

  return (
    <main className="page">
      <h1>My Interviews</h1>
      {error && <p className="error">{error}</p>}

      <div className="jobs-grid">
        {items.map(item => (
          <div className="job-card" key={item.id}>
            <h2>{item.round_name}</h2>
            <p>Company: {item.company_name}</p>
            <p>Job: {item.job_title}</p>
            <p>Date: {item.interview_date}</p>
            <p>Mode: {item.mode}</p>
            <p>Status: {item.status}</p>
            {item.location_or_link && (
              <a href={item.location_or_link} target="_blank" rel="noreferrer">
                Open Interview Link
              </a>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
