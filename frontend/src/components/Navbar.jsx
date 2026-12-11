// frontend/src/components/Navbar.jsx
import { Link, useLocation } from "react-router-dom";

export default function Navbar({ user, onLogout }) {
  const location = useLocation(); // Tells us which page we are on right now!

  // Helper function to highlight the active button
  const linkStyle = (path) => ({
    color: location.pathname === path ? "#38bdf8" : "white",
    textDecoration: "none",
    fontWeight: location.pathname === path ? "bold" : "normal",
    padding: "8px 12px",
    borderRadius: "6px",
    backgroundColor: location.pathname === path ? "#0f172a" : "transparent",
  });

  // Badge color based on key
  const badgeColor =
    user.role === "STUDENT" ? "#2563eb" : user.role === "TEACHER" ? "#16a34a" : "#d97706";

  return (
    <nav style={{
      display: "flex",
      flexWrap: "wrap",
      gap: "12px",
      padding: "14px 24px",
      background: "#1e293b",
      color: "white",
      alignItems: "center",
      boxShadow: "0 2px 8px rgba(0,0,0,0.15)"
    }}>
      <strong style={{ fontSize: "18px", marginRight: "10px" }}>🏫 SmartCampus</strong>

      <Link to="/" style={linkStyle("/")}>📊 Attendance</Link>
      <Link to="/papers" style={linkStyle("/papers")}>📚 Exam Papers</Link>

      {/* Only Students see the Resume Robot */}
      {user.role === "STUDENT" && (
        <Link to="/ats" style={linkStyle("/ats")}>🤖 Resume ATS</Link>
      )}

      <Link to="/interviews" style={linkStyle("/interviews")}>🎟️ Interview Slots</Link>

      {/* Right side: User Badge & Logout */}
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "12px" }}>
        <span style={{ background: badgeColor, padding: "4px 10px", borderRadius: "20px", fontSize: "13px", fontWeight: "bold" }}>
          {user.name} • {user.role}
        </span>
        <button
          onClick={onLogout}
          style={{ padding: "6px 12px", background: "#ef4444", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}