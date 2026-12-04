
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function ManageJobs() {
  const [jobs, setJobs] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const result = await apiRequest("/jobs");
      setJobs(result.data || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (id, status) => {
    try {
      await apiRequest(`/jobs/${id}/approval`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page">
      <h1>Manage Jobs</h1>
      {error && <p className="error">{error}</p>}

      {jobs.map(job => (
        <div className="job-card" key={job.id}>
          <h2>{job.job_title}</h2>
          <p>{job.company_name}</p>
          <p>Status: {job.status}</p>
          {job.status === "PENDING_APPROVAL" && (
            <>
              <button onClick={() => approve(job.id, "APPROVED")}>
                Approve
              </button>
              <button
                className="danger-btn"
                onClick={() => approve(job.id, "REJECTED")}
              >
                Reject
              </button>
            </>
          )}
        </div>
      ))}
    </main>
  );
}
