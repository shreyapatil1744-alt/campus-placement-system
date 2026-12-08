// File: StudentProfile.jsx
// Purpose: Student profile management page for creating, viewing, updating academic details, and uploading a resume.
// Important functionality:
//   - Captures unique University PRN number, roll number, Computer stream course (BCS, BCA, BSC),
//     current year of study (First Year, Second Year, Third Year, Final / Last Year), CGPA, backlogs, phone, and skills.
//   - Automatically switches between POST /students/profile (create) and PUT /students/me (update).

import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";

const COMPUTER_COURSES = [
  { value: "BCS", label: "BCS (Computer)" },
  { value: "BCA", label: "BCA (Computer)" },
  { value: "BSC", label: "BSC (Computer)" }
];

const STUDY_YEARS = [
  { value: "First Year", label: "First Year" },
  { value: "Second Year", label: "Second Year" },
  { value: "Third Year", label: "Third Year" },
  { value: "Final Year", label: "Final / Last Year" }
];

export default function StudentProfile() {
  const [hasProfile, setHasProfile] = useState(false);
  const [form, setForm] = useState({
    prn_number: "",
    roll_number: "",
    department: "Computer",
    course: "BCS",
    study_year: "First Year",
    graduation_year: "",
    cgpa: "",
    backlog_count: "0",
    phone_number: "",
    skills: ""
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/students/me")
      .then(result => {
        if (result.data) {
          setHasProfile(true);
          setForm(old => ({
            ...old,
            prn_number: result.data.prn_number ?? "",
            roll_number: result.data.roll_number ?? "",
            department: result.data.department ?? "Computer",
            course: result.data.course ?? "BCS",
            study_year: result.data.study_year ?? "First Year",
            graduation_year: result.data.graduation_year ?? "",
            cgpa: result.data.cgpa ?? "",
            backlog_count: result.data.backlog_count ?? result.data.backlogs ?? "0",
            phone_number: result.data.phone_number ?? result.data.phone ?? "",
            skills: result.data.skills ?? ""
          }));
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
      const endpoint = hasProfile ? "/students/me" : "/students/profile";
      const method = hasProfile ? "PUT" : "POST";

      const result = await apiRequest(endpoint, {
        method,
        body: JSON.stringify(form)
      });
      setHasProfile(true);
      setMessage(result.message || "Profile saved");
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
        <div>
          <label>University PRN Number</label>
          <input
            name="prn_number"
            value={form.prn_number}
            onChange={change}
            placeholder="Enter unique university PRN"
            required
          />
        </div>

        <div>
          <label>Roll Number</label>
          <input
            name="roll_number"
            value={form.roll_number}
            onChange={change}
            placeholder="Enter unique roll number"
            required
          />
        </div>

        <div>
          <label>Stream / Department</label>
          <input
            name="department"
            value={form.department}
            onChange={change}
            required
          />
        </div>

        <div>
          <label>Course (Computer)</label>
          <select name="course" value={form.course} onChange={change} required>
            {COMPUTER_COURSES.map(c => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Current Year of Study</label>
          <select name="study_year" value={form.study_year} onChange={change} required>
            {STUDY_YEARS.map(y => (
              <option key={y.value} value={y.value}>{y.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label>Graduation Year</label>
          <input
            type="number"
            name="graduation_year"
            value={form.graduation_year}
            onChange={change}
            placeholder="e.g. 2027"
            required
          />
        </div>

        <div>
          <label>CGPA</label>
          <input
            type="number"
            step="0.01"
            min="0"
            max="10"
            name="cgpa"
            value={form.cgpa}
            onChange={change}
            required
          />
        </div>

        <div>
          <label>Backlog Count</label>
          <input
            type="number"
            min="0"
            name="backlog_count"
            value={form.backlog_count}
            onChange={change}
            required
          />
        </div>

        <div>
          <label>Phone Number</label>
          <input
            name="phone_number"
            value={form.phone_number}
            onChange={change}
          />
        </div>

        <div>
          <label>Skills</label>
          <input
            name="skills"
            value={form.skills}
            onChange={change}
            placeholder="e.g. JavaScript, SQL, React"
          />
        </div>

        <button>{hasProfile ? "Update Profile" : "Save Profile"}</button>
      </form>

      <div className="form-card">
        <h2>Upload Resume (PDF)</h2>
        <input type="file" accept=".pdf,application/pdf" onChange={uploadResume} />
      </div>
    </main>
  );
}
