// File: Company.jsx
// Purpose: Company profile management page for Company accounts.
// Important functionality:
//   - Loads existing company details from GET /companies/me (populated on registration).
//   - Saves updated company details (name, contact person, phone, website, industry, address, description) to the companies table.

import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function Company() {
  const [form, setForm] = useState({
    company_name: "",
    contact_person: "",
    phone_number: "",
    website: "",
    industry: "",
    address: "",
    description: ""
  });

  const [approvalStatus, setApprovalStatus] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/companies/me")
      .then(result => {
        if (result.data) {
          setApprovalStatus(result.data.approval_status || "");
          setForm({
            company_name: result.data.company_name ?? "",
            contact_person: result.data.contact_person ?? "",
            phone_number: result.data.phone_number ?? "",
            website: result.data.website ?? "",
            industry: result.data.industry ?? "",
            address: result.data.address ?? "",
            description: result.data.description ?? ""
          });
        }
      })
      .catch(err => {
        if (err.status !== 404) {
          setError(err.message);
        }
      });
  }, []);

  const change = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async e => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const result = await apiRequest("/companies", {
        method: "POST",
        body: JSON.stringify(form)
      });
      setMessage(result.message || "Company details saved for approval");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page">
      <h1>Company Profile</h1>
      {approvalStatus && <p>Approval Status: <strong>{approvalStatus}</strong></p>}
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
              required={field === "company_name"}
            />
          </div>
        ))}
        <button>Save Company Details</button>
      </form>
    </main>
  );
}
