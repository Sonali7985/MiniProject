// frontend/src/pages/Attendance.jsx
import { useState } from "react";

export default function Attendance({ user }) {
  const [subjects, setSubjects] = useState([
    { id: 1, name: "Mathematics", attended: 18, total: 20 },
    { id: 2, name: "Computer Science", attended: 13, total: 20 }, // Below 75%!
    { id: 3, name: "Physics", attended: 16, total: 20 },
  ]);
  const [leaveSent, setLeaveSent] = useState(false);

  // Teacher clicks "Present" to add +1 attended class!
  const markPresent = (id) => {
    setSubjects(subjects.map((sub) =>
      sub.id === id ? { ...sub, attended: sub.attended + 1, total: sub.total + 1 } : sub
    ));
  };

  return (
    <div>
      <h2>📊 Attendance Regulation Dashboard</h2>
      <p style={{ color: "#475569" }}>Minimum required attendance: <strong>75%</strong></p>

      <div style={{ display: "grid", gap: "15px", marginTop: "20px" }}>
        {subjects.map((sub) => {
          const percent = Math.round((sub.attended / sub.total) * 100);
          const isSafe = percent >= 75;

          return (
            <div key={sub.id} style={{ background: "white", padding: "20px", borderRadius: "10px", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <strong>{sub.name} ({sub.attended}/{sub.total} classes)</strong>
                <span style={{ color: isSafe ? "#16a34a" : "#dc2626", fontWeight: "bold" }}>
                  {percent}% {isSafe ? "✅ Safe" : "⚠️ Shortage!"}
                </span>
              </div>

              {/* Health Bar */}
              <div style={{ background: "#e2e8f0", height: "14px", borderRadius: "8px", overflow: "hidden" }}>
                <div style={{ width: `${percent}%`, height: "100%", background: isSafe ? "#22c55e" : "#ef4444", transition: "0.3s" }} />
              </div>

              {/* Teacher / Admin gets a button to mark class present */}
              {(user.role === "TEACHER" || user.role === "ADMIN") && (
                <button
                  onClick={() => markPresent(sub.id)}
                  style={{ marginTop: "12px", padding: "6px 12px", background: "#2563eb", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
                >
                  + Mark Today's Class Present
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Student Sick-Note Upload Box */}
      {user.role === "STUDENT" && (
        <div style={{ marginTop: "25px", background: "#fffbeb", border: "1px solid #f59e0b", padding: "16px", borderRadius: "10px" }}>
          <strong>🏥 Below 75%? Upload Medical / Event Proof:</strong>
          <div style={{ marginTop: "10px", display: "flex", gap: "10px" }}>
            <input type="file" />
            <button onClick={() => setLeaveSent(true)} style={{ padding: "6px 14px", background: "#d97706", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>
              Submit to Admin
            </button>
          </div>
          {leaveSent && <p style={{ color: "#16a34a", marginTop: "8px" }}>✅ Request sent to college authority for approval!</p>}
        </div>
      )}
    </div>
  );
}