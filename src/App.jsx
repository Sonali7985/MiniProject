import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Attendance from "./pages/Attendance";
import Interviews from "./pages/Interviews";
import Login from "./pages/Login";
import Papers from "./pages/Papers";
import ResumeATS from "./pages/ResumeATS";
import { loadFromStorage, resetDemoStorage, saveToStorage, STORAGE_KEYS } from "./utils/storage";

export default function App() {
  const [user, setUser] = useState(() => loadFromStorage(STORAGE_KEYS.USER, null));
  const [theme, setTheme] = useState(() => loadFromStorage(STORAGE_KEYS.THEME, "light"));
  const [toast, setToast] = useState("");
  const [resetTick, setResetTick] = useState(0);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    saveToStorage(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  useEffect(() => {
    if (user) {
      saveToStorage(STORAGE_KEYS.USER, user);
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }, [user]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = (message) => setToast(message);

  const handleResetDemo = () => {
    resetDemoStorage();
    setResetTick((tick) => tick + 1);
    notify("Demo data restored to defaults.");
  };

  if (!user) {
    return <Login onLogin={(userData) => setUser(userData)} />;
  }

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar
          user={user}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
          onResetDemo={handleResetDemo}
          onLogout={() => setUser(null)}
        />

        <main className="app-main" key={resetTick}>
          <Routes>
            <Route path="/" element={<Attendance user={user} onNotify={notify} />} />
            <Route path="/papers" element={<Papers user={user} onNotify={notify} />} />
            <Route
              path="/ats"
              element={
                user.role === "STUDENT" ? (
                  <ResumeATS onNotify={notify} />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route path="/interviews" element={<Interviews user={user} onNotify={notify} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {toast && (
          <div className="toast-banner" role="status" aria-live="polite">
            {toast}
          </div>
        )}
      </div>
    </BrowserRouter>
  );
}
