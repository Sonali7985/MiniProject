
// frontend/src/pages/ResumeATS.jsx
import { useState } from "react";

export default function ResumeATS() {
  const [resumeText, setResumeText] = useState("");
  const [jobDesc, setJobDesc] = useState("React JavaScript HTML CSS Git Teamwork");
  const [result, setResult] = useState(null);

  const checkScore = () => {
    const keywords = jobDesc.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
    const uniqueKeywords = [...new Set(keywords)];
    const resumeLower = resumeText.toLowerCase();

    const matched = uniqueKeywords.filter((word) => resumeLower.includes(word));
    const missing = uniqueKeywords.filter((word) => !resumeLower.includes(word));
    const score = uniqueKeywords.length ? Math.round((matched.length / uniqueKeywords.length) * 100) : 0;

    setResult({ score, matched, missing });
  };

  return (
    <div>
      <h2>🤖 Resume ATS Score Robot</h2>
      <p>Upload your resume or paste your skills below to see how well you match a job!</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginTop: "15px" }}>
        <div style={{ background: "white", padding: "20px", borderRadius: "10px" }}>
          <label><strong>1. Upload Resume (.pdf/.txt) or Paste Text:</strong></label>
          <input type="file" style={{ display: "block", margin: "10px 0" }} />
          <textarea
            rows="6"
            placeholder="Paste your resume text here (e.g., Built a college website using React, JavaScript, HTML, and CSS...)"
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            style={{ width: "100%", padding: "10px" }}
          />

          <label style={{ display: "block", marginTop: "12px" }}><strong>2. Target Job Keywords:</strong></label>
          <input
            type="text"
            value={jobDesc}
            onChange={(e) => setJobDesc(e.target.value)}
            style={{ width: "100%", padding: "8px", marginTop: "6px" }}
          />

          <button onClick={checkScore} style={{ marginTop: "15px", width: "100%", padding: "12px", background: "#2563eb", color: "white", border: "none", borderRadius: "8px", fontSize: "16px", cursor: "pointer" }}>
            🚀 Calculate ATS Score
          </button>
        </div>

        {/* Score Result Box */}
        <div style={{ background: "white", padding: "20px", borderRadius: "10px", textAlign: "center" }}>
          {!result ? (
            <p style={{ color: "#64748b", marginTop: "60px" }}>Click "Calculate ATS Score" to see your grade!</p>
          ) : (
            <div>
              <h3>Your ATS Match Score</h3>
              <div style={{ fontSize: "48px", fontWeight: "bold", color: result.score >= 70 ? "#16a34a" : "#dc2626", margin: "10px 0" }}>
                {result.score} / 100
              </div>
              <p><strong>✅ Matched:</strong> {result.matched.join(", ") || "None"}</p>
              <p style={{ color: "#dc2626" }}><strong>❌ Missing:</strong> {result.missing.join(", ") || "None!"}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}