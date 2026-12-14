/** Demo data shown inside the home-page tablet. Edit freely — nothing here is real. */

export type Stage = "New" | "Screening" | "Interview" | "Offer" | "Hired";

export type Candidate = {
  initials: string;
  name: string;
  role: string;
  tags: string[];
  match: number;
  stage: Stage;
  applied: string;
  location: string;
  experience: string;
  tint: string;
};

export const CANDIDATES: Candidate[] = [
  { initials: "AS", name: "Aarav Sharma", role: "Senior DevOps Engineer", tags: ["DevOps", "Terraform", "Kubernetes"], match: 92, stage: "Interview", applied: "2d", location: "Bengaluru", experience: "7 yrs", tint: "#8b5cf6" },
  { initials: "PN", name: "Priya Nair", role: "Product Designer", tags: ["Figma", "Design systems", "UX research"], match: 88, stage: "Screening", applied: "3d", location: "Remote", experience: "5 yrs", tint: "#ec4899" },
  { initials: "RV", name: "Rohan Verma", role: "Frontend Engineer", tags: ["React", "TypeScript", "Next.js"], match: 85, stage: "New", applied: "5h", location: "Pune", experience: "4 yrs", tint: "#0ea5e9" },
  { initials: "SK", name: "Sneha Kapoor", role: "Data Analyst", tags: ["SQL", "Python", "Tableau"], match: 79, stage: "Screening", applied: "1d", location: "Hyderabad", experience: "3 yrs", tint: "#f59e0b" },
  { initials: "KM", name: "Karan Mehta", role: "Backend Engineer", tags: ["Node.js", "PostgreSQL", "AWS"], match: 74, stage: "Offer", applied: "1w", location: "Mumbai", experience: "6 yrs", tint: "#10b981" },
  { initials: "AI", name: "Ananya Iyer", role: "HR Generalist", tags: ["Onboarding", "HRIS", "Payroll"], match: 71, stage: "New", applied: "8h", location: "Chennai", experience: "4 yrs", tint: "#6366f1" },
  { initials: "VS", name: "Vikram Singh", role: "Senior DevOps Engineer", tags: ["AWS", "Docker", "CI/CD"], match: 64, stage: "Screening", applied: "4d", location: "Delhi", experience: "8 yrs", tint: "#64748b" },
  { initials: "MJ", name: "Meera Joshi", role: "Product Designer", tags: ["Prototyping", "Figma", "Motion"], match: 58, stage: "Hired", applied: "2w", location: "Remote", experience: "2 yrs", tint: "#14b8a6" },
];

export const STAGE_STYLE: Record<Stage, { bg: string; fg: string }> = {
  New: { bg: "#eef2ff", fg: "#4f46e5" },
  Screening: { bg: "#fef3c7", fg: "#b45309" },
  Interview: { bg: "#ede9fe", fg: "#7c3aed" },
  Offer: { bg: "#dcfce7", fg: "#15803d" },
  Hired: { bg: "#d1fae5", fg: "#047857" },
};

export const AGENT_MESSAGES = [
  'Scanning LinkedIn for "Senior DevOps"',
  "Scored Aarav Sharma — 92% pipeline fit",
  "Analyzing sentiment on Priya Nair's application",
  'Sourcing shortlist for "Frontend Engineer"',
  "Agent heartbeat OK — queue healthy",
  "Parsed 3 new resumes from careers page",
  "Matched Rohan Verma to 2 open roles",
  "Drafted interview kit for Product Designer",
  "Flagged duplicate applicant — merged profiles",
];

export const TEAM = [
  { initials: "YS", name: "Yash Sapkale", email: "yash@company.com", role: "Admin", status: "Active", last: "Now", tint: "#111827" },
  { initials: "NR", name: "Neha Rao", email: "neha@company.com", role: "Recruiter", status: "Active", last: "5m ago", tint: "#8b5cf6" },
  { initials: "DP", name: "Dev Patel", email: "dev@company.com", role: "Hiring manager", status: "Active", last: "1h ago", tint: "#0ea5e9" },
  { initials: "MS", name: "Maya Sen", email: "maya@company.com", role: "Recruiter", status: "Active", last: "3h ago", tint: "#ec4899" },
  { initials: "AK", name: "Arjun Kumar", email: "arjun@company.com", role: "Interviewer", status: "Active", last: "Yesterday", tint: "#f59e0b" },
  { initials: "RT", name: "Riya Thomas", email: "riya@company.com", role: "Interviewer", status: "Invited", last: "—", tint: "#10b981" },
  { initials: "SG", name: "Sahil Gupta", email: "sahil@company.com", role: "Hiring manager", status: "Invited", last: "—", tint: "#64748b" },
];

export const ROLE_STYLE: Record<string, { bg: string; fg: string }> = {
  Admin: { bg: "#111827", fg: "#ffffff" },
  Recruiter: { bg: "#ede9fe", fg: "#7c3aed" },
  "Hiring manager": { bg: "#e0f2fe", fg: "#0369a1" },
  Interviewer: { bg: "#fef3c7", fg: "#b45309" },
};

export const JOBS = [
  { title: "Senior DevOps Engineer", team: "Engineering", location: "Bengaluru · Hybrid", applicants: 18 },
  { title: "Frontend Engineer", team: "Engineering", location: "Remote", applicants: 14 },
  { title: "Product Designer", team: "Design", location: "Remote", applicants: 9 },
  { title: "Data Analyst", team: "Analytics", location: "Hyderabad", applicants: 4 },
  { title: "HR Generalist", team: "People", location: "Chennai", applicants: 3 },
];
