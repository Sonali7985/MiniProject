// frontend/src/pages/Login.jsx
import { useState } from "react";

export default function Login({ onLogin }) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("STUDENT"); // Default key is Student

  const handleSubmit = (e) => {
    e.preventDefault(); // Stops the page from refreshing
    if (!name.trim()) return alert("Please type your name first!");
    onLogin({ name, role }); // Hands your key to the main app!
  };

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto", textAlign: "center", fontFamily: "sans-serif" }}>
      <h2>🏫 Smart College Portal</h2>
      <p>Pick your key to enter the building:</p>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
        <input
          type="text"
          placeholder="Enter your name (e.g., Aarav)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ padding: "10px", fontSize: "16px" }}
        />

        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          style={{ padding: "10px", fontSize: "16px" }}
        >
          <option value="STUDENT">🔵 Student Key</option>
          <option value="TEACHER">🟢 Teacher Key</option>
          <option value="ADMIN">🟡 Admin / Principal Key</option>
        </select>

        <button
          type="submit"
          style={{ padding: "12px", fontSize: "16px", backgroundColor: "#2563eb", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}
        >
          Unlock Door
        </button>
      </form>
    </div>
  );
}