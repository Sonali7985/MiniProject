
// frontend/src/pages/ResumeATS.jsx
import { useState } from "react";

const ROLE_PRESETS = [
  {
    label: "Frontend Developer",
    keywords: "React, JavaScript, TypeScript, HTML, CSS, Tailwind, Git, REST API, Responsive, Testing",
  },
  {
    label: "Full-Stack Engineer",
    keywords: "React, Node.js, Express, SQL, MongoDB, REST API, Docker, Git, Authentication, Testing",
  },
  {
    label: "Data Analyst",
    keywords: "Python, SQL, Excel, Pandas, Tableau, Power BI, Statistics, Visualization, ETL, Cleaning",
  },
  {
    label: "Backend / Java",
    keywords: "Java, Spring Boot, SQL, Microservices, REST API, Docker, Git, Unit Testing, Kafka, Redis",
  },
];

const ACTION_VERBS = [
  "built",
  "developed",
  "designed",
  "implemented",
  "optimized",
  "led",
  "created",
  "deployed",
  "automated",
  "improved",
  "architected",
  "reduced",
  "increased",
];

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseKeywords(raw) {
  const parts = raw
    .split(/[,\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);
  if (parts.length <= 1 && raw.includes(" ")) {
    return [...new Set(raw.split(/\s+/).map((s) => s.trim()).filter((s) => s.length >= 2))];
  }
  return [...new Set(parts)];
}

function hasKeyword(textLower, keyword) {
  const kw = keyword.toLowerCase();
  if (/[^a-z0-9]/.test(kw)) {
    return textLower.includes(kw);
  }
  const regex = new RegExp(`\\b${escapeRegExp(kw)}\\b`, "i");
  return regex.test(textLower);
}

function extractReadablePdfText(buffer) {
  const decoder = new TextDecoder("latin1");
  const raw = decoder.decode(buffer);
  const chunks = [];
  const parenRegex = /\(([^()\\]{2,120})\)/g;
  let match = parenRegex.exec(raw);
  while (match !== null) {
    const cleaned = match[1].replace(/[^\x20-\x7E]/g, " ").trim();
    if (/[a-zA-Z]{2,}/.test(cleaned)) {
      chunks.push(cleaned);
    }
    match = parenRegex.exec(raw);
  }
  return chunks.join(" ").replace(/\s+/g, " ").trim();
}

export default function ResumeATS({ onNotify }) {
  const [resumeText, setResumeText] = useState("");
  const [jobDesc, setJobDesc] = useState(ROLE_PRESETS[0].keywords);
  const [uploadedName, setUploadedName] = useState("");
  const [result, setResult] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedName(file.name);

    if (/\.pdf$/i.test(file.name)) {
      const buffer = await file.arrayBuffer();
      const extracted = extractReadablePdfText(buffer);
      if (extracted.length >= 40) {
        setResumeText(extracted);
        onNotify(`Extracted text from "${file.name}". Review and calculate score.`);
      } else {
        onNotify(
          `"${file.name}" uses compressed or scanned PDF streams. Paste your resume text below for accurate scoring.`
        );
      }
      return;
    }

    const text = await file.text();
    setResumeText(text);
    onNotify(`Loaded "${file.name}" into editor.`);
  };

  const checkScore = () => {
    const trimmed = resumeText.trim();
    if (!trimmed) {
      onNotify("Please upload a resume or paste your resume text first.");
      return;
    }

    const keywords = parseKeywords(jobDesc);
    const resumeLower = trimmed.toLowerCase();

    const matched = keywords.filter((kw) => hasKeyword(resumeLower, kw));
    const missing = keywords.filter((kw) => !hasKeyword(resumeLower, kw));

    const keywordScore = keywords.length ? (matched.length / keywords.length) * 100 : 0;

    // Hygiene & structure signals
    const checks = [
      {
        label: "Email address present",
        passed: /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed),
        tip: "Add a professional email address at the top of your resume.",
      },
      {
        label: "Phone number present",
        passed: /(\+?\d[\d\s\-()]{7,}\d)/.test(trimmed),
        tip: "Include a reachable phone number in your contact header.",
      },
      {
        label: "GitHub / LinkedIn / Portfolio link",
        passed: /(github\.com|linkedin\.com|portfolio|https?:\/\/)/i.test(trimmed),
        tip: "Include GitHub or LinkedIn URLs so recruiters can inspect your work.",
      },
      {
        label: "Strong action verbs used",
        passed: ACTION_VERBS.some((v) => hasKeyword(resumeLower, v)),
        tip: "Start bullet points with impact verbs like Built, Designed, or Optimized.",
      },
      {
        label: "Quantified achievements (numbers / %)",
        passed: /\b\d+%|\b\d+x\b|\b\d{2,}\+?/.test(trimmed),
        tip: "Add measurable outcomes (e.g., 'Reduced load time by 35%' or 'Served 500+ users').",
      },
    ];

    const passedChecks = checks.filter((c) => c.passed).length;
    const hygieneScore = (passedChecks / checks.length) * 100;
    const totalScore = Math.round(keywordScore * 0.7 + hygieneScore * 0.3);

    const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

    setResult({
      score: totalScore,
      keywordScore: Math.round(keywordScore),
      hygieneScore: Math.round(hygieneScore),
      matched,
      missing,
      checks,
      wordCount,
    });
  };

  const scoreColor =
    !result ? "var(--primary)" : result.score >= 75 ? "var(--success)" : result.score >= 50 ? "var(--warning)" : "var(--danger)";

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">🤖 Resume ATS Score Analyzer</h1>
          <p className="page-subtitle">
            Compare your resume against target job skills, formatting hygiene, and measurable impact.
          </p>
        </div>
      </div>

      {/* Role Presets */}
      <div className="card" style={{ marginBottom: "18px" }}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--text-secondary)", marginBottom: "10px" }}>
          Quick Role Presets:
        </div>
        <div className="pill-row">
          {ROLE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className={`pill-btn ${jobDesc === preset.keywords ? "active" : ""}`}
              onClick={() => setJobDesc(preset.keywords)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        {/* Left Input Panel */}
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div className="form-field">
            <label className="form-label" htmlFor="ats-file">
              1. Upload Resume (.txt, .md, or uncompressed .pdf)
            </label>
            <input id="ats-file" type="file" accept=".txt,.md,.pdf" onChange={handleFileUpload} />
            {uploadedName && (
              <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
                Loaded file: {uploadedName}
              </span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="ats-resume-text">
              2. Resume Text
            </label>
            <textarea
              id="ats-resume-text"
              rows="8"
              placeholder="Paste your resume text here (e.g., Built a SmartCampus portal using React, JavaScript, HTML, CSS, and Git, serving 400+ students...)"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="ats-keywords">
              3. Target Job Keywords (comma-separated)
            </label>
            <textarea
              id="ats-keywords"
              rows="2"
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
            />
          </div>

          <button type="button" className="btn btn-primary" onClick={checkScore} style={{ padding: "11px 16px" }}>
            🚀 Analyze ATS Match
          </button>
        </div>

        {/* Right Score Panel */}
        <div className="card" style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
          {!result ? (
            <div style={{ textAlign: "center", padding: "36px 12px", color: "var(--text-muted)" }}>
              <div style={{ fontSize: "40px", marginBottom: "8px" }}>📄</div>
              <p>Upload or paste your resume, pick target skills, and click Analyze ATS Match.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "16px" }}>
              {/* Score Ring */}
              <div style={{ display: "flex", alignItems: "center", gap: "18px", flexWrap: "wrap" }}>
                <div
                  style={{
                    width: "104px",
                    height: "104px",
                    borderRadius: "50%",
                    background: `conic-gradient(${scoreColor} ${result.score * 3.6}deg, var(--bg-muted) 0deg)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      width: "82px",
                      height: "82px",
                      borderRadius: "50%",
                      background: "var(--bg-elevated)",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <span style={{ fontSize: "24px", fontWeight: 800, color: scoreColor }}>
                      {result.score}
                    </span>
                    <span style={{ fontSize: "11px", color: "var(--text-muted)" }}>/ 100</span>
                  </div>
                </div>

                <div>
                  <h3 style={{ marginBottom: "4px" }}>ATS Match Breakdown</h3>
                  <div style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                    Keywords: <strong>{result.keywordScore}%</strong> (70% weight)
                  </div>
                  <div style={{ fontSize: "13px", color: "var(--text-secondary)" }}>
                    Resume Hygiene: <strong>{result.hygieneScore}%</strong> (30% weight)
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "4px" }}>
                    Word count: {result.wordCount} words
                  </div>
                </div>
              </div>

              {/* Matched / Missing Keywords */}
              <div>
                <div style={{ fontSize: "13px", fontWeight: 700, marginBottom: "6px" }}>
                  ✅ Matched Skills ({result.matched.length})
                </div>
                <div className="pill-row">
                  {result.matched.length === 0 ? (
                    <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>None matched yet</span>
                  ) : (
                    result.matched.map((kw) => (
                      <span key={kw} className="badge badge-success">
                        {kw}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div>
                <div style={{ fontSize: "13px", fontWeight: 700, marginBottom: "6px" }}>
                  ❌ Missing Skills ({result.missing.length})
                </div>
                <div className="pill-row">
                  {result.missing.length === 0 ? (
                    <span className="badge badge-success">All target keywords covered!</span>
                  ) : (
                    result.missing.map((kw) => (
                      <span key={kw} className="badge badge-danger">
                        {kw}
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Checklist */}
              <div className="card-subtle">
                <div style={{ fontSize: "13px", fontWeight: 700, marginBottom: "8px" }}>
                  Resume Hygiene Checklist
                </div>
                <div style={{ display: "grid", gap: "6px", fontSize: "13px" }}>
                  {result.checks.map((c) => (
                    <div key={c.label}>
                      <span>{c.passed ? "✅" : "⚠️"} </span>
                      <strong>{c.label}</strong>
                      {!c.passed && (
                        <span style={{ color: "var(--text-secondary)" }}> — {c.tip}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}