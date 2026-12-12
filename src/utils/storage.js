// Persistent storage helpers & default demo seed data for SmartCampus

export const STORAGE_KEYS = {
  USER: "smartcampus_user_v1",
  THEME: "smartcampus_theme_v1",
  SUBJECTS: "smartcampus_subjects_v1",
  LEAVE_REQUESTS: "smartcampus_leaves_v1",
  PAPERS: "smartcampus_papers_v1",
  BOOKMARKS: "smartcampus_paper_bookmarks_v1",
  SLOTS: "smartcampus_interview_slots_v1",
};

export const DEFAULT_SUBJECTS = [
  { id: 1, code: "MA201", name: "Mathematics", attended: 18, total: 20 },
  { id: 2, code: "CS301", name: "Computer Science", attended: 13, total: 20 },
  { id: 3, code: "PH102", name: "Physics", attended: 16, total: 20 },
  { id: 4, code: "CS305", name: "Database Systems", attended: 14, total: 18 },
];

export const DEFAULT_LEAVES = [
  {
    id: 101,
    studentName: "Aarav",
    subjectId: 2,
    subjectName: "Computer Science",
    classesCount: 2,
    reason: "Inter-college Hackathon Participation",
    fileName: "hackathon_certificate.pdf",
    status: "PENDING",
    submittedAt: "2026-12-10",
  },
];

export const DEFAULT_PAPERS = [
  {
    id: 1,
    title: "Data Structures End-Sem",
    year: "2025",
    sem: "Sem 3",
    examType: "End-Sem",
    uploader: "Prof. Sharma",
    content:
      "Section A (10x2 = 20 Marks)\n1. Compare time complexity of QuickSort and MergeSort.\n2. Explain AVL tree rotations with an example.\n\nSection B (4x10 = 40 Marks)\n3. Implement Dijkstra's shortest path algorithm and trace it on a weighted graph.\n4. Explain B-Trees and their role in database indexing.",
  },
  {
    id: 2,
    title: "Engineering Mathematics II",
    year: "2024",
    sem: "Sem 2",
    examType: "End-Sem",
    uploader: "Dr. Verma",
    content:
      "1. Solve the second-order differential equation y'' - 5y' + 6y = e^(2x).\n2. Find eigenvalues and eigenvectors of the given 3x3 symmetric matrix.\n3. Evaluate the Laplace transform of t * sin(3t).",
  },
  {
    id: 3,
    title: "Operating Systems Mid-Sem",
    year: "2025",
    sem: "Sem 4",
    examType: "Mid-Sem",
    uploader: "Prof. Nair",
    content:
      "1. State Coffman's four necessary conditions for deadlock.\n2. Compare Preemptive SJF and Round Robin scheduling with Gantt charts.\n3. Explain paging with TLB and calculate effective memory access time.",
  },
  {
    id: 4,
    title: "Database Management Systems Quiz",
    year: "2025",
    sem: "Sem 4",
    examType: "Quiz",
    uploader: "Prof. Rao",
    content:
      "1. Normalize the given relation up to BCNF.\n2. Write SQL queries using GROUP BY, HAVING, and window functions.\n3. Explain ACID properties and 2-Phase Locking.",
  },
];

export const DEFAULT_SLOTS = [
  { id: 1, company: "Google Campus Drive", role: "SWE Intern", date: "2026-12-18", time: "10:00 AM", bookedBy: "Rohan" },
  { id: 2, company: "Google Campus Drive", role: "SWE Intern", date: "2026-12-18", time: "10:20 AM", bookedBy: null },
  { id: 3, company: "Microsoft Internship", role: "Explore Intern", date: "2026-12-19", time: "11:00 AM", bookedBy: null },
  { id: 4, company: "Microsoft Internship", role: "Explore Intern", date: "2026-12-19", time: "11:20 AM", bookedBy: null },
  { id: 5, company: "Atlassian Placement", role: "SDE-1", date: "2026-12-20", time: "02:30 PM", bookedBy: null },
];

export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or storage disabled errors
  }
}

export function resetDemoStorage() {
  Object.values(STORAGE_KEYS).forEach((key) => {
    if (key !== STORAGE_KEYS.USER && key !== STORAGE_KEYS.THEME) {
      localStorage.removeItem(key);
    }
  });
}