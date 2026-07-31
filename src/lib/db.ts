import { supabase } from './supabase';
import type { JobApplication, Status } from './types';

// ─── Type mapping ────────────────────────────────────────────────────────────
// DB column names use snake_case; the app uses camelCase.

type DbRow = {
  id: string;
  job_title: string;
  company: string;
  company_logo?: string;
  source: string;
  link: string;
  location: string;
  work_type: string;
  employment_type: string;
  seniority?: string;
  salary_min?: number;
  salary_max?: number;
  currency: string;
  priority: string;
  description: string;
  notes: string;
  tags: string[];
  status: string;
  applied_date: string;
  next_follow_up?: string;
  history: { status: string; date: string }[];
  created_at: string;
  // AI fields
  ai_summary?: string;
  key_requirements?: any;
  skills_needed?: any;
  match_score?: number;
  strengths?: any;
  missing_skills?: any;
  status_probability?: string;
  follow_up_recommendation?: string;
  // Conditional fields
  rejection_reason?: string;
  offered_salary?: number;
  offer_deadline?: string;
  negotiation_notes?: string;
  interview_date?: string;
  interviewer?: string;
  meeting_link?: string;
};

function toApp(row: DbRow): JobApplication {
  return {
    id: row.id,
    jobTitle: row.job_title,
    company: row.company,
    companyLogo: row.company_logo,
    source: row.source,
    link: row.link,
    location: row.location,
    workType: row.work_type as JobApplication['workType'],
    employmentType: row.employment_type as JobApplication['employmentType'],
    seniority: row.seniority as JobApplication['seniority'],
    salaryMin: row.salary_min,
    salaryMax: row.salary_max,
    currency: row.currency as JobApplication['currency'],
    priority: row.priority as JobApplication['priority'],
    description: row.description,
    notes: row.notes,
    tags: row.tags || [],
    status: row.status as Status,
    appliedDate: row.applied_date,
    nextFollowUp: row.next_follow_up,
    history: row.history as { status: Status; date: string }[],
    aiSummary: row.ai_summary,
    keyRequirements: row.key_requirements,
    skillsNeeded: row.skills_needed,
    matchScore: row.match_score,
    strengths: row.strengths,
    missingSkills: row.missing_skills,
    statusProbability: row.status_probability,
    followUpRecommendation: row.follow_up_recommendation,
    rejectionReason: row.rejection_reason,
    offeredSalary: row.offered_salary,
    offerDeadline: row.offer_deadline,
    negotiationNotes: row.negotiation_notes,
    interviewDate: row.interview_date,
    interviewer: row.interviewer,
    meetingLink: row.meeting_link,
  };
}

function toDb(app: Partial<JobApplication>): Partial<DbRow> {
  const row: Partial<DbRow> = {};
  if (app.jobTitle !== undefined) row.job_title = app.jobTitle;
  if (app.company !== undefined) row.company = app.company;
  if (app.companyLogo !== undefined) row.company_logo = app.companyLogo;
  if (app.source !== undefined) row.source = app.source;
  if (app.link !== undefined) row.link = app.link;
  if (app.location !== undefined) row.location = app.location;
  if (app.workType !== undefined) row.work_type = app.workType;
  if (app.employmentType !== undefined) row.employment_type = app.employmentType;
  if (app.seniority !== undefined) row.seniority = app.seniority;
  if (app.salaryMin !== undefined) row.salary_min = app.salaryMin;
  if (app.salaryMax !== undefined) row.salary_max = app.salaryMax;
  if (app.currency !== undefined) row.currency = app.currency;
  if (app.priority !== undefined) row.priority = app.priority;
  if (app.description !== undefined) row.description = app.description;
  if (app.notes !== undefined) row.notes = app.notes;
  if (app.tags !== undefined) row.tags = app.tags;
  if (app.status !== undefined) row.status = app.status;
  if (app.appliedDate !== undefined) row.applied_date = app.appliedDate;
  if (app.nextFollowUp !== undefined) row.next_follow_up = app.nextFollowUp;
  if (app.history !== undefined) row.history = app.history;
  
  if (app.aiSummary !== undefined) row.ai_summary = app.aiSummary;
  if (app.keyRequirements !== undefined) row.key_requirements = app.keyRequirements;
  if (app.skillsNeeded !== undefined) row.skills_needed = app.skillsNeeded;
  if (app.matchScore !== undefined) row.match_score = app.matchScore;
  if (app.strengths !== undefined) row.strengths = app.strengths;
  if (app.missingSkills !== undefined) row.missing_skills = app.missingSkills;
  if (app.statusProbability !== undefined) row.status_probability = app.statusProbability;
  if (app.followUpRecommendation !== undefined) row.follow_up_recommendation = app.followUpRecommendation;
  
  if (app.rejectionReason !== undefined) row.rejection_reason = app.rejectionReason;
  if (app.offeredSalary !== undefined) row.offered_salary = app.offeredSalary;
  if (app.offerDeadline !== undefined) row.offer_deadline = app.offerDeadline;
  if (app.negotiationNotes !== undefined) row.negotiation_notes = app.negotiationNotes;
  if (app.interviewDate !== undefined) row.interview_date = app.interviewDate;
  if (app.interviewer !== undefined) row.interviewer = app.interviewer;
  if (app.meetingLink !== undefined) row.meeting_link = app.meetingLink;
  
  return row;
}

// ─── CRUD ────────────────────────────────────────────────────────────────────
async function checkDb() {
  if (!supabase) {
    throw new Error("Supabase is not initialized. Please ensure VITE_SUPABASE_ANON_KEY starts with 'ey' and restart your server.");
  }
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    throw new Error("You must be signed in to access applications.");
  }
}

export async function fetchApplications(): Promise<JobApplication[]> {
  await checkDb();
  const { data, error } = await (supabase as any)
    .from('applications')
    .select('*')
    .order('applied_date', { ascending: false });

  if (error) throw new Error(error.message);
  return (data as DbRow[]).map(toApp);
}

export async function insertApplication(
  app: Omit<JobApplication, 'id'>
): Promise<JobApplication> {
  await checkDb();
  const row = toDb(app);
  const { data, error } = await (supabase as any)
    .from('applications')
    .insert(row)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return toApp(data as DbRow);
}

export async function updateApplicationDb(
  id: string,
  updates: Partial<JobApplication>
): Promise<JobApplication> {
  await checkDb();
  const row = toDb(updates);
  const { data, error } = await (supabase as any)
    .from('applications')
    .update(row)
    .eq('id', id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return toApp(data as DbRow);
}

export async function deleteApplicationDb(id: string): Promise<void> {
  await checkDb();
  const { error } = await (supabase as any).from('applications').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function updateStatusDb(
  id: string,
  status: Status,
  history: { status: Status; date: string }[]
): Promise<JobApplication> {
  return updateApplicationDb(id, { status, history });
}
