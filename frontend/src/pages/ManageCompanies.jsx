
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function ManageCompanies() {
  const [companies, setCompanies] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const result = await apiRequest("/companies");
      setCompanies(result.data || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const approve = async (id, status) => {
    try {
      await apiRequest(`/companies/${id}/approval`, {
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
      <h1>Manage Companies</h1>
      {error && <p className="error">{error}</p>}

      {companies.map(company => (
        <div className="job-card" key={company.id}>
          <h2>{company.company_name}</h2>
          <p>{company.industry}</p>
          <p>Status: {company.approval_status}</p>
          {company.approval_status === "PENDING" && (
            <>
              <button onClick={() => approve(company.id, "APPROVED")}>
                Approve
              </button>
              <button
                className="danger-btn"
                onClick={() => approve(company.id, "REJECTED")}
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
