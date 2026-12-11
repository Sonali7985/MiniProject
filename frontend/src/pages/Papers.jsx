// frontend/src/pages/Papers.jsx
import { useState } from "react";

export default function Papers({ user }) {
  const [search, setSearch] = useState("");
  const [newTitle, setNewTitle] = useState("");
  const [papers, setPapers] = useState([
    { id: 1, title: "Data Structures End-Sem", year: "2025", sem: "Sem 3" },
    { id: 2, title: "Engineering Mathematics II", year: "2024", sem: "Sem 2" },
    { id: 3, title: "Operating Systems Mid-Sem", year: "2025", sem: "Sem 4" },
  ]);

  const addPaper = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setPapers([{ id: Date.now(), title: newTitle, year: "2026", sem: "Sem 4" }, ...papers]);
    setNewTitle("");
  };

  const filtered = papers.filter((p) => p.title.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <h2>📚 Previous Year Question Papers</h2>

      {/* Teacher/Admin Upload Form */}
      {(user.role === "TEACHER" || user.role === "ADMIN") && (
        <form onSubmit={addPaper} style={{ display: "flex", gap: "10px", marginBottom: "20px", background: "#dcfce7", padding: "15px", borderRadius: "8px" }}>
          <input
            type="text"
            placeholder="New Paper Title (e.g., DBMS 2025)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            style={{ flex: 1, padding: "8px" }}
          />
          <button type="submit" style={{ padding: "8px 16px", background: "#16a34a", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>
            + Upload Paper
          </button>
        </form>
      )}

      {/* Search Bar */}
      <input
        type="text"
        placeholder="🔍 Type subject name to filter..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ width: "100%", padding: "12px", fontSize: "16px", borderRadius: "8px", border: "1px solid #cbd5e1", marginBottom: "20px" }}
      />

      {/* Paper Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "15px" }}>
        {filtered.map((paper) => (
          <div key={paper.id} style={{ background: "white", padding: "18px", borderRadius: "10px", boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>
            <span style={{ fontSize: "12px", background: "#e0f2fe", color: "#0369a1", padding: "3px 8px", borderRadius: "4px" }}>
              {paper.sem} • {paper.year}
            </span>
            <h4 style={{ margin: "10px 0" }}>{paper.title}</h4>
            <button onClick={() => alert(`Opening PDF: ${paper.title}`)} style={{ padding: "6px 12px", background: "#2563eb", color: "white", border: "none", borderRadius: "6px", cursor: "pointer" }}>
              📄 Read / Download PDF
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}