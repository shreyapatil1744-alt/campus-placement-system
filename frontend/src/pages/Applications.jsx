
// File: Applications.jsx
// Purpose: Displays the logged-in Student's submitted job applications and their statuses.
// Important functionality:
//   - Fetches personal application history from GET /applications/me.

import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function Applications() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/applications/me")
      .then(result => setItems(result.data || []))
      .catch(err => setError(err.message));
  }, []);

  return (
    <main className="page">
      <h1>My Applications</h1>
      {error && <p className="error">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Job</th>
              <th>Company</th>
              <th>Status</th>
              <th>Applied Date</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id}>
                <td>{item.job_title}</td>
                <td>{item.company_name}</td>
                <td>{item.status}</td>
                <td>{item.applied_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
