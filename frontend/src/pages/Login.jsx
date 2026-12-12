// frontend/src/pages/Login.jsx
import { useState } from "react";

const DEMO_USERS = [
  { name: "Aarav", role: "STUDENT", department: "CSE • Sem 4", label: "Student Demo" },
  { name: "Prof. Sharma", role: "TEACHER", department: "Computer Science", label: "Teacher Demo" },
  { name: "Dr. Kapoor", role: "ADMIN", department: "Academic Office", label: "Admin Demo" },
];

export default function Login({ onLogin }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [department, setDepartment] = useState("CSE • Sem 4");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter your full name to continue.");
      return;
    }
    setError("");
    onLogin({
      name: trimmed,
      role,
      department: department.trim() || "General",
    });
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div style={{ textAlign: "center", marginBottom: "22px" }}>
          <div style={{ fontSize: "34px", marginBottom: "6px" }}>🏫</div>
          <h1 style={{ fontSize: "24px", marginBottom: "6px" }}>SmartCampus Portal</h1>
          <p className="page-subtitle">
            Attendance, question papers, ATS resume check &amp; placement slots in one place.
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div className="form-field">
            <label className="form-label" htmlFor="login-name">
              Your Name
            </label>
            <input
              id="login-name"
              type="text"
              placeholder="e.g., Aarav Singh"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="login-role">
              Portal Role
            </label>
            <select id="login-role" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="STUDENT">Student — Attendance, Papers, ATS &amp; Slots</option>
              <option value="TEACHER">Teacher — Mark Classes, Upload Papers &amp; Leaves</option>
              <option value="ADMIN">Admin — Full Controls &amp; Placement Drives</option>
            </select>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="login-dept">
              Department / Semester
            </label>
            <input
              id="login-dept"
              type="text"
              placeholder="e.g., CSE • Sem 4"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            />
          </div>

          {error && (
            <div className="badge badge-danger" style={{ justifyContent: "center", padding: "8px 12px" }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ padding: "11px 16px", marginTop: "4px" }}>
            Enter SmartCampus
          </button>
        </form>

        <div className="divider-text">or try a quick demo profile</div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px" }}>
          {DEMO_USERS.map((demo) => (
            <button
              key={demo.role}
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onLogin({ name: demo.name, role: demo.role, department: demo.department })}
              style={{ flexDirection: "column", gap: "2px", padding: "8px 6px" }}
            >
              <span style={{ fontSize: "12px" }}>{demo.label}</span>
              <span style={{ fontSize: "11px", color: "var(--text-muted)", fontWeight: 500 }}>{demo.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}