export type Status = 
  | 'Wishlist'
  | 'Applied'
  | 'HR Screening'
  | 'Assessment'
  | 'Interview'
  | 'Final Interview'
  | 'Offer'
  | 'Accepted'
  | 'Rejected'
  | 'Ghosted';

export type WorkType = 'Remote' | 'Hybrid' | 'On-site';

export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Internship' | 'Freelance' | 'Temporary';

export type SeniorityLevel = 'Intern' | 'Junior' | 'Mid-level' | 'Senior' | 'Lead' | 'Manager' | 'Director';

export type Priority = 'High' | 'Medium' | 'Low';

export type Currency = 'IDR' | 'USD' | 'SGD' | 'EUR' | 'GBP';

export interface JobApplication {
  id: string;
  jobTitle: string;
  company: string;
  companyLogo?: string;
  source: string;
  link: string;
  location: string;
  workType: WorkType;
  employmentType: EmploymentType;
  seniority?: SeniorityLevel;
  salaryMin?: number;
  salaryMax?: number;
  currency: Currency;
  priority: Priority;
  description: string;
  notes: string;
  tags: string[];
  status: Status;
  appliedDate: string;
  nextFollowUp?: string;
  history: { status: Status; date: string }[];
  
  // AI Enhanced Fields
  aiSummary?: string;
  keyRequirements?: string[];
  skillsNeeded?: string[];
  matchScore?: number;
  strengths?: string[];
  missingSkills?: string[];
  statusProbability?: string;
  followUpRecommendation?: string;

  // Conditional Fields
  rejectionReason?: string;
  offeredSalary?: number;
  offerDeadline?: string;
  negotiationNotes?: string;
  interviewDate?: string;
  interviewer?: string;
  meetingLink?: string;
}

export type AiProvider = 'openai' | 'anthropic' | 'openrouter' | 'ollama-free';

export interface AiConfig {
  provider: AiProvider;
  apiKey: string;
  model: string;
}
