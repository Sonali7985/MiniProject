// Configure PDF.js Worker
if (window.pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
}

// Default Seed Students
const DEFAULT_STUDENTS = [
  { id: "STU101", name: "Aarav Sharma" },
  { id: "STU102", name: "Priya Verma" },
  { id: "STU103", name: "Rohan Das" }
];

const SUBJECTS = [
  "Data Structures",
  "Web Development",
  "Database Systems",
  "Operating Systems"
];

// Storage Helpers
function getStudents() {
  const saved = localStorage.getItem("erp_students_db");
  if (!saved) {
    localStorage.setItem("erp_students_db", JSON.stringify(DEFAULT_STUDENTS));
    return DEFAULT_STUDENTS;
  }
  return JSON.parse(saved);
}

function saveStudents(list) {
  localStorage.setItem("erp_students_db", JSON.stringify(list));
}

function getAttendanceDB() {
  return JSON.parse(localStorage.getItem("erp_attendance_db")) || [];
}

function saveAttendanceDB(records) {
  localStorage.setItem("erp_attendance_db", JSON.stringify(records));
}

// DOM References
const loginView = document.getElementById("login-view");
const appShell = document.getElementById("app-shell");
const loginForm = document.getElementById("login-form");
const dateInput = document.getElementById("attendance-date");
const subjectSelect = document.getElementById("subject-select");

dateInput.valueAsDate = new Date();

// Authentication
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const role = document.getElementById("role-select").value;
  const userId = document.getElementById("user-id").value.trim().toUpperCase();
  if (!userId) return;

  localStorage.setItem("erp_current_user", JSON.stringify({ role, userId }));
  initApp();
});

document.getElementById("logout-btn").addEventListener("click", () => {
  localStorage.removeItem("erp_current_user");
  location.reload();
});

function initApp() {
  const user = JSON.parse(localStorage.getItem("erp_current_user"));
  if (!user) return;

  loginView.classList.add("hidden");
  appShell.classList.remove("hidden");
  document.getElementById("user-badge").textContent = `${user.role.toUpperCase()} • ${user.userId}`;

  if (user.role === "teacher") {
    document.getElementById("teacher-attendance").classList.remove("hidden");
    document.getElementById("student-attendance").classList.add("hidden");
    renderTeacherRoster();
  } else {
    document.getElementById("student-attendance").classList.remove("hidden");
    document.getElementById("teacher-attendance").classList.add("hidden");
    renderStudentDashboard(user.userId);
  }
}

// Sidebar Tab Navigation
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("hidden"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.remove("hidden");
  });
});

// ================= TEACHER FEATURES =================

function renderTeacherRoster() {
  const students = getStudents();
  const db = getAttendanceDB();
  const selectedSubject = subjectSelect.value;
  const selectedDate = dateInput.value;

  const tbody = document.getElementById("teacher-student-list");
  tbody.innerHTML = students
    .map((s) => {
      // Pre-fill existing status if already saved for this date & subject
      const existing = db.find(
        (r) => r.studentId === s.id && r.subject === selectedSubject && r.date === selectedDate
      );
      const currentStatus = existing ? existing.status : "Present";

      return `
      <tr>
        <td><strong>${s.id}</strong></td>
        <td>${s.name}</td>
        <td>
          <select data-student="${s.id}" class="status-select">
            <option value="Present" ${currentStatus === "Present" ? "selected" : ""}>Present</option>
            <option value="Absent" ${currentStatus === "Absent" ? "selected" : ""}>Absent</option>
          </select>
        </td>
      </tr>`;
    })
    .join("");
}

subjectSelect.addEventListener("change", renderTeacherRoster);
dateInput.addEventListener("change", renderTeacherRoster);

// Add New Student
document.getElementById("add-student-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("new-stu-id").value.trim().toUpperCase();
  const name = document.getElementById("new-stu-name").value.trim();
  if (!id || !name) return;

  const students = getStudents();
  if (students.some((s) => s.id === id)) {
    alert("Student Roll No already exists.");
    return;
  }

  students.push({ id, name });
  saveStudents(students);
  document.getElementById("new-stu-id").value = "";
  document.getElementById("new-stu-name").value = "";
  renderTeacherRoster();
});

// Save Attendance
document.getElementById("save-attendance-btn").addEventListener("click", () => {
  const subject = subjectSelect.value;
  const date = dateInput.value;
  if (!date) return alert("Please select a date.");

  const db = getAttendanceDB();
  document.querySelectorAll(".status-select").forEach((sel) => {
    const studentId = sel.dataset.student;
    const idx = db.findIndex(
      (r) => r.studentId === studentId && r.subject === subject && r.date === date
    );
    const entry = { studentId, subject, date, status: sel.value };
    if (idx > -1) db[idx] = entry;
    else db.push(entry);
  });

  saveAttendanceDB(db);
  const toast = document.getElementById("save-status");
  toast.textContent = `Saved attendance for ${subject} (${date})`;
  setTimeout(() => (toast.textContent = ""), 3000);
});

// Export CSV Report
document.getElementById("export-csv-btn").addEventListener("click", () => {
  const db = getAttendanceDB();
  if (!db.length) return alert("No attendance records to export.");

  const students = getStudents();
  const nameMap = Object.fromEntries(students.map((s) => [s.id, s.name]));

  const rows = [
    ["Date", "Subject", "Roll No", "Student Name", "Status"],
    ...db.map((r) => [r.date, r.subject, r.studentId, nameMap[r.studentId] || "Unknown", r.status])
  ];

  const csvContent = "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `attendance_report_${dateInput.value}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});

// ================= STUDENT FEATURES =================

function renderStudentDashboard(studentId) {
  const db = getAttendanceDB().filter((r) => r.studentId === studentId);
  const tbody = document.getElementById("student-subject-rows");
  let totalAttended = 0;
  let totalClasses = 0;

  tbody.innerHTML = SUBJECTS.map((sub) => {
    const subRecords = db.filter((r) => r.subject === sub);
    const attended = subRecords.filter((r) => r.status === "Present").length;
    const total = subRecords.length;
    totalAttended += attended;
    totalClasses += total;

    const pct = total === 0 ? 100 : Math.round((attended / total) * 100);
    const isEligible = pct >= 75;

    return `
      <tr>
        <td><strong>${sub}</strong></td>
        <td>${attended}</td>
        <td>${total}</td>
        <td>${pct}%</td>
        <td class="${total === 0 ? "" : isEligible ? "status-ok" : "status-low"}">
          ${total === 0 ? "No Classes Yet" : isEligible ? "Eligible (75%+)" : "Shortage (<75%)"}
        </td>
      </tr>`;
  }).join("");

  const overallPct = totalClasses === 0 ? 100 : Math.round((totalAttended / totalClasses) * 100);
  document.getElementById("overall-stats").innerHTML = `
    <div class="stat-card"><small>Total Classes Held</small><h3>${totalClasses}</h3></div>
    <div class="stat-card"><small>Classes Attended</small><h3>${totalAttended}</h3></div>
    <div class="stat-card"><small>Overall Attendance</small><h3>${overallPct}%</h3></div>
  `;

  // Render Recent History
  const historyBody = document.getElementById("student-history-rows");
  const sorted = [...db].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 15);
  historyBody.innerHTML = sorted.length
    ? sorted
        .map(
          (r) => `
        <tr>
          <td>${r.date}</td>
          <td>${r.subject}</td>
          <td class="${r.status === "Present" ? "status-ok" : "status-low"}">${r.status}</td>
        </tr>`
        )
        .join("")
    : `<tr><td colspan="3">No attendance records logged yet.</td></tr>`;
}

// ================= ATS SCORE CHECKER =================

// PDF Text Extraction
document.getElementById("pdf-upload").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const statusEl = document.getElementById("pdf-status");
  statusEl.textContent = "Extracting text from PDF...";

  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let extractedText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      extractedText += content.items.map((item) => item.str).join(" ") + "\n";
    }

    document.getElementById("resume-text").value = extractedText.trim();
    statusEl.textContent = `Loaded: ${file.name} (${pdf.numPages} page${pdf.numPages > 1 ? "s" : ""})`;
  } catch (err) {
    statusEl.textContent = "Failed to read PDF. Try pasting text manually.";
  }
});

// ATS Scoring Engine
document.getElementById("analyze-ats-btn").addEventListener("click", () => {
  const resume = document.getElementById("resume-text").value.trim().toLowerCase();
  const jd = document.getElementById("jd-text").value.trim().toLowerCase();
  if (!resume || !jd) {
    alert("Please provide both your Resume content and a Target Job Description.");
    return;
  }

  const stopWords = new Set([
    "and", "the", "with", "for", "that", "this", "from", "have", "will",
    "your", "are", "you", "our", "work", "team", "role", "skills", "years",
    "experience", "using", "ability", "strong", "knowledge", "good", "must"
  ]);

  const jdTokens = [...new Set(jd.match(/\b[a-z][a-z0-9+#.-]{2,}\b/g) || [])].filter(
    (w) => !stopWords.has(w)
  );

  const matched = jdTokens.filter((word) => resume.includes(word));
  const missing = jdTokens.filter((word) => !resume.includes(word)).slice(0, 15);

  // Scoring Weights: 65% Keywords + 20% Core Sections + 15% Quantified Metrics & Contact
  const coreSections = ["experience", "education", "skills", "projects"].filter((sec) =>
    resume.includes(sec)
  );
  const hasMetrics = /\d+%|\d+\+/.test(resume);
  const hasContact = /@|linkedin\.com|github\.com/.test(resume);

  const keywordScore = jdTokens.length ? (matched.length / jdTokens.length) * 65 : 0;
  const sectionScore = (coreSections.length / 4) * 20;
  const impactScore = (hasMetrics ? 10 : 0) + (hasContact ? 5 : 0);

  const finalScore = Math.min(100, Math.round(keywordScore + sectionScore + impactScore));

  // Display Results
  document.getElementById("ats-result").classList.remove("hidden");
  document.getElementById("ats-score-value").textContent = `${finalScore}%`;

  const ring = document.getElementById("score-ring");
  const ringColor = finalScore >= 75 ? "#16a34a" : finalScore >= 50 ? "#d97706" : "#dc2626";
  ring.style.borderColor = ringColor;
  document.getElementById("ats-score-value").style.color = ringColor;

  document.getElementById("matched-keywords").textContent = matched.length
    ? matched.slice(0, 15).join(", ")
    : "None";
  document.getElementById("missing-keywords").textContent = missing.length
    ? missing.join(", ")
    : "None! Strong keyword alignment.";

  document.getElementById("ats-checklist").innerHTML = `
    <li><strong>Keyword Coverage:</strong> ${matched.length} of ${jdTokens.length} target terms matched</li>
    <li><strong>Resume Sections:</strong> ${coreSections.length}/4 detected (${coreSections.join(", ") || "None"})</li>
    <li><strong>Quantified Impact:</strong> ${hasMetrics ? "Detected (numbers/percentages found)" : "Missing — add measurable outcomes (e.g., 'reduced latency by 30%')"}</li>
    <li><strong>Contact / Links:</strong> ${hasContact ? "Detected (Email/GitHub/LinkedIn)" : "Missing — include email or portfolio links"}</li>
  `;
});

// Boot App
initApp();