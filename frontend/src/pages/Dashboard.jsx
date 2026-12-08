// File: Dashboard.jsx
// Purpose: Displays the role-specific placement summary dashboard for Student, Company, and Admin users.
// Important functionality:
//   - Fetches summary stats from /dashboard/student, /dashboard/company, or /dashboard/admin based on user.role.
//   - Displays upcoming interviews for students and approval status for companies.

import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest(`/dashboard/${user.role.toLowerCase()}`)
      .then(result => setData(result.data))
      .catch(err => setError(err.message));
  }, [user.role]);

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!data) return <main className="page">Loading dashboard...</main>;

  let summary = {};

  if (user.role === "STUDENT") summary = data.applicationSummary || {};
  if (user.role === "COMPANY") summary = {
    ...data.jobSummary,
    ...data.applicationSummary
  };
  if (user.role === "ADMIN") summary = {
    ...data.users,
    ...data.companies,
    ...data.jobs,
    ...data.applications
  };

  return (
    <main className="page">
      <h1>{user.role} Dashboard</h1>
      <p>Welcome, {user.name || user.email}</p>
      {user.role === "COMPANY" && data.company && (
        <p>Company Approval Status: <strong>{data.company.approval_status}</strong></p>
      )}

      <div className="dashboard-grid">
        {Object.entries(summary).map(([key, value]) => (
          <div className="stat-card" key={key}>
            <h3>{key.replace(/([A-Z])/g, " $1")}</h3>
            <h2>{value ?? 0}</h2>
          </div>
        ))}
      </div>

      {user.role === "STUDENT" && (
        <>
          <h2>Upcoming Interviews</h2>
          <table>
            <tbody>
              {data.upcomingInterviews?.map(item => (
                <tr key={item.id}>
                  <td>{item.company_name}</td>
                  <td>{item.round_name}</td>
                  <td>{item.interview_date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </main>
  );
}
