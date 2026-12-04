
import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

export default function StudentProfile() {
  const [form, setForm] = useState({
    phone: "",
    department: "",
    graduation_year: "",
    cgpa: "",
    backlogs: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/students/me")
      .then(result => {
        if (result.data) {
          setForm(old => ({ ...old, ...result.data }));
        }
      })
      .catch(err => setError(err.message));
  }, []);

  const change = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async e => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const result = await apiRequest("/students/me", {
        method: "PUT",
        body: JSON.stringify(form)
      });
      setMessage(result.message || "Profile updated");
    } catch (err) {
      setError(err.message);
    }
  };

  const uploadResume = async e => {
    const file = e.target.files[0];
    if (!file) return;

    const body = new FormData();
    body.append("resume", file);

    try {
      const result = await apiRequest("/students/me/resume", {
        method: "POST",
        body
      });
      setMessage(result.message || "Resume uploaded");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page">
      <h1>Student Profile</h1>

      {message && <p className="success">{message}</p>}
      {error && <p className="error">{error}</p>}

      <form className="form-card" onSubmit={submit}>
        {Object.keys(form).map(field => (
          <div key={field}>
            <label>{field.replaceAll("_", " ")}</label>
            <input
              name={field}
              value={form[field] ?? ""}
              onChange={change}
              required
            />
          </div>
        ))}
        <button>Save Profile</button>
      </form>

      <div className="form-card">
        <h2>Upload Resume (PDF)</h2>
        <input type="file" accept=".pdf,application/pdf" onChange={uploadResume} />
      </div>
    </main>
  );
}
