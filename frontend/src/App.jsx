import { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Attendance from "./pages/Attendance";
import Papers from "./pages/Papers";
import ResumeATS from "./pages/ResumeATS";
import Interviews from "./pages/Interviews";

export default function App() {
  const [user, setUser] = useState(null);

  if (!user) {
    return <Login onLogin={(userData) => setUser(userData)} />;
  }

  return (
    <BrowserRouter>
      <div style={{ minHeight: "100vh", backgroundColor: "#f1f5f9", fontFamily: "sans-serif" }}>
        <Navbar user={user} onLogout={() => setUser(null)} />

        <div style={{ maxWidth: "950px", margin: "0 auto", padding: "30px 20px" }}>
          <Routes>
            <Route path="/" element={<Attendance user={user} />} />
            <Route path="/papers" element={<Papers user={user} />} />
            <Route path="/ats" element={<ResumeATS />} />
            <Route path="/interviews" element={<Interviews user={user} />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}