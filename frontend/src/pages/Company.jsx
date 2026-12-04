
import { useState } from "react";
import { apiRequest } from "../services/api";

export default function Company() {
  const [form, setForm] = useState({
    company_name: "",
    website: "",
    description: "",
    industry: "",
    address: ""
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
      const result = await apiRequest("/companies", {
        method: "POST",
        body: JSON.stringify(form)
      });
      setMessage(result.message || "Company submitted for approval");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page">
      <h1>Company Registration</h1>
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
        <button>Submit Company</button>
      </form>
    </main>
  );
}
