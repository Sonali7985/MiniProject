// frontend/src/components/Navbar.jsx
import { Link, useLocation } from "react-router-dom";

const ROLE_COLORS = {
  STUDENT: "#2563eb",
  TEACHER: "#16a34a",
  ADMIN: "#d97706",
};

export default function Navbar({ user, theme, onToggleTheme, onResetDemo, onLogout }) {
  const location = useLocation();
  const isActive = (path) => (location.pathname === path ? "nav-link active" : "nav-link");

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <span>🏫</span>
          <span>SmartCampus</span>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          <Link to="/" className={isActive("/")}>
            📊 Attendance
          </Link>
          <Link to="/papers" className={isActive("/papers")}>
            📚 Exam Papers
          </Link>
          {user.role === "STUDENT" && (
            <Link to="/ats" className={isActive("/ats")}>
              🤖 Resume ATS
            </Link>
          )}
          <Link to="/interviews" className={isActive("/interviews")}>
            🎟️ Interview Slots
          </Link>
        </nav>

        <div className="nav-actions">
          <span
            className="role-pill"
            style={{ backgroundColor: ROLE_COLORS[user.role] || "#475569" }}
            title={user.department || user.role}
          >
            {user.name} • {user.role}
          </span>

          <button
            type="button"
            className="btn btn-nav btn-sm"
            onClick={onToggleTheme}
            title="Toggle light/dark theme"
          >
            {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
          </button>

          <button
            type="button"
            className="btn btn-nav btn-sm"
            onClick={onResetDemo}
            title="Restore sample demo data"
          >
            ↺ Reset
          </button>

          <button type="button" className="btn btn-danger btn-sm" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}