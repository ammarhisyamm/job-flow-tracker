export const STATUSES = [
  "Saved",
  "Applied",
  "HR Screening",
  "Interview",
  "Technical Test",
  "Offering",
  "Rejected",
  "Accepted",
] as const;

export type Status = (typeof STATUSES)[number];

export const STATUS_COLOR: Record<Status, string> = {
  Saved: "var(--status-saved)",
  Applied: "var(--status-applied)",
  "HR Screening": "var(--status-screening)",
  Interview: "var(--status-interview)",
  "Technical Test": "var(--status-test)",
  Offering: "var(--status-offering)",
  Rejected: "var(--status-rejected)",
  Accepted: "var(--status-accepted)",
};

export type WorkType = "Remote" | "Hybrid" | "On-site";
export type EmploymentType = "Full-time" | "Part-time" | "Contract" | "Internship";

export interface JobApplication {
  id: string;
  jobTitle: string;
  company: string;
  source: string;
  link: string;
  location: string;
  workType: WorkType;
  employmentType: EmploymentType;
  salary: string;
  description: string;
  notes: string;
  status: Status;
  appliedDate: string;
  history: { status: Status; date: string }[];
}

export const APPLICATIONS: JobApplication[] = [
  {
    id: "1",
    jobTitle: "Senior Frontend Engineer",
    company: "Linear",
    source: "LinkedIn",
    link: "https://linear.app/careers",
    location: "Remote",
    workType: "Remote",
    employmentType: "Full-time",
    salary: "$140k - $180k",
    description: "Build the next generation of project management tools using React and TypeScript.",
    notes: "Recruiter reached out via LinkedIn. Strong interest.",
    status: "Interview",
    appliedDate: "2026-05-08",
    history: [
      { status: "Saved", date: "2026-05-02" },
      { status: "Applied", date: "2026-05-08" },
      { status: "HR Screening", date: "2026-05-10" },
      { status: "Interview", date: "2026-05-13" },
    ],
  },
  {
    id: "2",
    jobTitle: "Product Designer",
    company: "Notion",
    source: "Company website",
    link: "https://notion.so/careers",
    location: "San Francisco, CA",
    workType: "Hybrid",
    employmentType: "Full-time",
    salary: "$130k - $170k",
    description: "Design intuitive workflows for millions of Notion users.",
    notes: "Portfolio submitted. Awaiting response.",
    status: "Applied",
    appliedDate: "2026-05-11",
    history: [
      { status: "Saved", date: "2026-05-09" },
      { status: "Applied", date: "2026-05-11" },
    ],
  },
  {
    id: "3",
    jobTitle: "Full Stack Developer",
    company: "Vercel",
    source: "AngelList",
    link: "https://vercel.com/careers",
    location: "Remote",
    workType: "Remote",
    employmentType: "Full-time",
    salary: "$120k - $160k",
    description: "Work on Next.js and the Vercel platform.",
    notes: "",
    status: "Technical Test",
    appliedDate: "2026-05-05",
    history: [
      { status: "Applied", date: "2026-05-05" },
      { status: "HR Screening", date: "2026-05-07" },
      { status: "Technical Test", date: "2026-05-12" },
    ],
  },
  {
    id: "4",
    jobTitle: "UX Researcher",
    company: "Figma",
    source: "LinkedIn",
    link: "https://figma.com/careers",
    location: "New York, NY",
    workType: "Hybrid",
    employmentType: "Full-time",
    salary: "$110k - $145k",
    description: "Lead user research for Figma's design tools.",
    notes: "",
    status: "Rejected",
    appliedDate: "2026-04-28",
    history: [
      { status: "Applied", date: "2026-04-28" },
      { status: "Rejected", date: "2026-05-06" },
    ],
  },
  {
    id: "5",
    jobTitle: "Backend Engineer",
    company: "Stripe",
    source: "Referral",
    link: "https://stripe.com/jobs",
    location: "Remote",
    workType: "Remote",
    employmentType: "Full-time",
    salary: "$150k - $200k",
    description: "Build payment infrastructure at scale.",
    notes: "Referred by Alex.",
    status: "Offering",
    appliedDate: "2026-04-20",
    history: [
      { status: "Applied", date: "2026-04-20" },
      { status: "HR Screening", date: "2026-04-22" },
      { status: "Interview", date: "2026-04-28" },
      { status: "Technical Test", date: "2026-05-04" },
      { status: "Offering", date: "2026-05-12" },
    ],
  },
  {
    id: "6",
    jobTitle: "Junior Developer",
    company: "Shopify",
    source: "Indeed",
    link: "https://shopify.com/careers",
    location: "Toronto, Canada",
    workType: "Remote",
    employmentType: "Full-time",
    salary: "$80k - $100k",
    description: "Join the Shopify storefront team.",
    notes: "",
    status: "Saved",
    appliedDate: "2026-05-14",
    history: [{ status: "Saved", date: "2026-05-14" }],
  },
  {
    id: "7",
    jobTitle: "DevOps Engineer",
    company: "GitHub",
    source: "LinkedIn",
    link: "https://github.com/careers",
    location: "Remote",
    workType: "Remote",
    employmentType: "Contract",
    salary: "$130k - $170k",
    description: "Maintain GitHub Actions infrastructure.",
    notes: "",
    status: "HR Screening",
    appliedDate: "2026-05-09",
    history: [
      { status: "Applied", date: "2026-05-09" },
      { status: "HR Screening", date: "2026-05-13" },
    ],
  },
];
