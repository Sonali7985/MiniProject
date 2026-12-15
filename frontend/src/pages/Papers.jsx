// frontend/src/pages/Papers.jsx
import { useEffect, useState } from "react";
import {
  DEFAULT_PAPERS,
  loadFromStorage,
  saveToStorage,
  STORAGE_KEYS,
} from "../utils/storage";

const SEMESTERS = ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6", "Sem 7", "Sem 8"];
const EXAM_TYPES = ["End-Sem", "Mid-Sem", "Quiz"];

export default function Papers({ user, onNotify }) {
  const [papers, setPapers] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PAPERS, DEFAULT_PAPERS)
  );
  const [bookmarks, setBookmarks] = useState(() =>
    loadFromStorage(STORAGE_KEYS.BOOKMARKS, [])
  );

  const [search, setSearch] = useState("");
  const [semFilter, setSemFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  // Upload form state (Teacher/Admin)
  const [newTitle, setNewTitle] = useState("");
  const [newSem, setNewSem] = useState("Sem 4");
  const [newYear, setNewYear] = useState("2026");
  const [newType, setNewType] = useState("End-Sem");
  const [newContent, setNewContent] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");

  // Preview modal
  const [activePaper, setActivePaper] = useState(null);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.PAPERS, papers);
  }, [papers]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.BOOKMARKS, bookmarks);
  }, [bookmarks]);

  const isStaff = user.role === "TEACHER" || user.role === "ADMIN";

  const handlePaperFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    if (!newTitle.trim()) {
      setNewTitle(file.name.replace(/\.[^.]+$/, ""));
    }
    if (file.type.startsWith("text/") || /\.(txt|md)$/i.test(file.name)) {
      const text = await file.text();
      setNewContent(text.slice(0, 6000));
    }
  };

  const addPaper = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      onNotify("Please enter a paper title.");
      return;
    }

    const created = {
      id: Date.now(),
      title: newTitle.trim(),
      year: newYear.trim() || "2026",
      sem: newSem,
      examType: newType,
      uploader: user.name,
      fileName: uploadedFileName || undefined,
      content:
        newContent.trim() ||
        `${newTitle.trim()} (${newType}, ${newSem} • ${newYear})\nUploaded by ${user.name}.`,
    };

    setPapers((prev) => [created, ...prev]);
    setNewTitle("");
    setNewContent("");
    setUploadedFileName("");
    onNotify(`Uploaded "${created.title}".`);
  };

  const toggleBookmark = (id) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const deletePaper = (id) => {
    const target = papers.find((p) => p.id === id);
    setPapers((prev) => prev.filter((p) => p.id !== id));
    if (activePaper?.id === id) setActivePaper(null);
    onNotify(`Deleted "${target?.title || "paper"}".`);
  };

  const downloadPaper = (paper) => {
    const body = [
      paper.title,
      `${paper.sem} | ${paper.examType} | ${paper.year}`,
      `Uploaded by: ${paper.uploader || "Faculty"}`,
      "----------------------------------------",
      paper.content || "No question text attached.",
    ].join("\n\n");

    const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${paper.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded "${paper.title}".`);
  };

  const availableSems = [...new Set(papers.map((p) => p.sem))].sort();

  const filtered = papers.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      (p.uploader || "").toLowerCase().includes(search.toLowerCase());
    const matchesSem = semFilter === "ALL" || p.sem === semFilter;
    const matchesType = typeFilter === "ALL" || p.examType === typeFilter;
    const matchesBookmark = !onlyBookmarked || bookmarks.includes(p.id);
    return matchesSearch && matchesSem && matchesType && matchesBookmark;
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">📚 Previous Year Question Papers</h1>
          <p className="page-subtitle">
            Search, bookmark, preview, and download past semester papers.
          </p>
        </div>
        <span className="badge badge-info">{filtered.length} papers shown</span>
      </div>

      {/* Staff Upload Form */}
      {isStaff && (
        <form onSubmit={addPaper} className="card" style={{ marginBottom: "20px" }}>
          <h3 style={{ marginBottom: "12px" }}>📤 Upload New Question Paper</h3>
          <div className="grid-2" style={{ gap: "12px" }}>
            <div className="form-field">
              <label className="form-label" htmlFor="paper-title">
                Paper Title
              </label>
              <input
                id="paper-title"
                type="text"
                placeholder="e.g., Computer Networks End-Sem"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
              <div className="form-field">
                <label className="form-label" htmlFor="paper-sem">
                  Semester
                </label>
                <select id="paper-sem" value={newSem} onChange={(e) => setNewSem(e.target.value)}>
                  {SEMESTERS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="paper-type">
                  Exam Type
                </label>
                <select id="paper-type" value={newType} onChange={(e) => setNewType(e.target.value)}>
                  {EXAM_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="paper-year">
                  Year
                </label>
                <input
                  id="paper-year"
                  type="text"
                  value={newYear}
                  onChange={(e) => setNewYear(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="grid-2" style={{ gap: "12px", marginTop: "12px" }}>
            <div className="form-field">
              <label className="form-label" htmlFor="paper-notes">
                Questions / Notes (optional)
              </label>
              <textarea
                id="paper-notes"
                rows="2"
                placeholder="Paste key questions or syllabus topics..."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="paper-file">
                Attach Text/Markdown File (optional)
              </label>
              <input id="paper-file" type="file" accept=".txt,.md,.pdf" onChange={handlePaperFileUpload} />
              {uploadedFileName && (
                <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                  Selected: {uploadedFileName}
                </span>
              )}
            </div>
          </div>

          <button type="submit" className="btn btn-success" style={{ marginTop: "12px" }}>
            + Publish Paper
          </button>
        </form>
      )}

      {/* Search & Filters */}
      <div className="card" style={{ marginBottom: "20px", display: "grid", gap: "12px" }}>
        <input
          type="text"
          placeholder="🔍 Search by subject, title, or faculty..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: "100%" }}
        />

        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "space-between", alignItems: "center" }}>
          <div className="pill-row">
            <button
              type="button"
              className={`pill-btn ${semFilter === "ALL" ? "active" : ""}`}
              onClick={() => setSemFilter("ALL")}
            >
              All Semesters
            </button>
            {availableSems.map((sem) => (
              <button
                key={sem}
                type="button"
                className={`pill-btn ${semFilter === sem ? "active" : ""}`}
                onClick={() => setSemFilter(sem)}
              >
                {sem}
              </button>
            ))}
          </div>

          <div className="pill-row">
            {["ALL", ...EXAM_TYPES].map((t) => (
              <button
                key={t}
                type="button"
                className={`pill-btn ${typeFilter === t ? "active" : ""}`}
                onClick={() => setTypeFilter(t)}
              >
                {t === "ALL" ? "All Types" : t}
              </button>
            ))}

            <button
              type="button"
              className={`pill-btn ${onlyBookmarked ? "active" : ""}`}
              onClick={() => setOnlyBookmarked((prev) => !prev)}
            >
              ★ Bookmarked ({bookmarks.length})
            </button>
          </div>
        </div>
      </div>

      {/* Papers Grid */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "36px" }}>
          <p style={{ color: "var(--text-muted)", marginBottom: "10px" }}>
            No question papers match your current filters.
          </p>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setSearch("");
              setSemFilter("ALL");
              setTypeFilter("ALL");
              setOnlyBookmarked(false);
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid-cards">
          {filtered.map((paper) => {
            const isBookmarked = bookmarks.includes(paper.id);
            return (
              <div
                key={paper.id}
                className="card"
                style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px" }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                    <span className="badge badge-info">
                      {paper.sem} • {paper.examType || "Exam"} • {paper.year}
                    </span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => toggleBookmark(paper.id)}
                      title={isBookmarked ? "Remove bookmark" : "Bookmark paper"}
                      aria-label={isBookmarked ? "Remove bookmark" : "Bookmark paper"}
                    >
                      {isBookmarked ? "★" : "☆"}
                    </button>
                  </div>

                  <h3 style={{ margin: "10px 0 4px", fontSize: "17px" }}>{paper.title}</h3>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)", marginBottom: 0 }}>
                    By {paper.uploader || "Faculty"}
                  </p>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setActivePaper(paper)}
                  >
                    👁 Preview
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => downloadPaper(paper)}
                  >
                    ⬇ Download
                  </button>
                  {isStaff && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => deletePaper(paper.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {activePaper && (
        <div className="modal-backdrop" onClick={() => setActivePaper(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
              <div>
                <span className="badge badge-info">
                  {activePaper.sem} • {activePaper.examType || "Exam"} • {activePaper.year}
                </span>
                <h2 style={{ marginTop: "8px", marginBottom: "4px" }}>{activePaper.title}</h2>
                <p className="page-subtitle">Uploaded by {activePaper.uploader || "Faculty"}</p>
              </div>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setActivePaper(null)}>
                ✕ Close
              </button>
            </div>

            <pre
              className="card-subtle"
              style={{
                marginTop: "16px",
                whiteSpace: "pre-wrap",
                fontFamily: "ui-monospace, Consolas, monospace",
                fontSize: "13px",
                lineHeight: 1.6,
              }}
            >
              {activePaper.content || "No question text provided for this paper."}
            </pre>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "16px" }}>
              <button type="button" className="btn btn-primary" onClick={() => downloadPaper(activePaper)}>
                ⬇ Download Copy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}