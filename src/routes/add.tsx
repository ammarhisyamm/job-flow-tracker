import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { AppLayout } from '@/components/AppLayout';
import { aiExtractJobData } from '@/lib/ai-service';
import { useApplicationStore } from '@/lib/store';
import { 
  JobApplication, 
  Status, 
  WorkType, 
  EmploymentType, 
  SeniorityLevel, 
  Priority, 
  Currency 
} from '@/lib/types';
import { 
  STATUSES, 
  WORK_TYPES, 
  EMPLOYMENT_TYPES, 
  SENIORITY_LEVELS, 
  CURRENCIES, 
  PRIORITIES, 
  SOURCES,
  STATUS_COLOR
} from '@/lib/dummy-data';
import { 
  ArrowLeft, 
  Plus, 
  Sparkles, 
  Link as LinkIcon, 
  MapPin, 
  Briefcase, 
  Clock, 
  GraduationCap, 
  DollarSign, 
  AlertCircle, 
  ChevronDown, 
  ChevronUp,
  Tag,
  Calendar,
  User,
  ExternalLink,
  Loader2,
  CheckCircle2,
  BrainCircuit,
  MessageSquare,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

export const Route = createFileRoute('/add')({
  component: AddPage,
});

const Section = ({ title, children, icon: Icon, description }: { title: string, children: React.ReactNode, icon?: any, description?: string }) => (
  <Card className="border-border/60 shadow-sm overflow-hidden transition-all hover:shadow-md bg-card/50 backdrop-blur-sm">
    <CardHeader className="pb-4 border-b border-border/40 bg-muted/20">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="h-4 w-4 text-primary" />}
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
      </div>
      {description && <CardDescription className="text-xs">{description}</CardDescription>}
    </CardHeader>
    <CardContent className="pt-6">
      {children}
    </CardContent>
  </Card>
);

const FormField = ({ label, children, required, icon: Icon }: { label: string, children: React.ReactNode, required?: boolean, icon?: any }) => (
  <div className="space-y-2">
    <div className="flex items-center gap-1.5">
      {Icon && <Icon className="h-3.5 w-3.5 text-muted-foreground" />}
      <Label className="text-sm font-medium text-foreground/80">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
    </div>
    {children}
  </div>
);

import { parseJobWithOpenRouter } from '@/lib/openrouter';

const AutoFillChecklist = ({ step }: { step: number }) => {
  const steps = [
    "Reading job page",
    "Extracting role details",
    "Generating summary",
    "Filling form"
  ];
  return (
    <div className="space-y-2 mt-4 text-sm text-muted-foreground animate-in slide-in-from-top-2">
      {steps.map((label, index) => {
        const isActive = step === index + 1;
        const isDone = step > index + 1;
        return (
          <div key={label} className={cn("flex items-center gap-2", isActive && "text-primary font-medium", isDone && "text-foreground")}>
            {isDone ? <CheckCircle2 className="h-4 w-4 text-green-500" /> : 
             isActive ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : 
             <div className="h-4 w-4 rounded-full border border-border/60" />}
            {label}
          </div>
        );
      })}
    </div>
  );
};

export default function AddPage() {
  const navigate = useNavigate();
  const addApplication = useApplicationStore((s) => s.addApplication);
  const aiConfig = useApplicationStore((s) => s.aiConfig);

  const [isAdvanced, setIsAdvanced] = useState(false);
  const [isAiParsing, setIsAiParsing] = useState(false);
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);
  
  const [autoFillLoading, setAutoFillLoading] = useState(false);
  const [autoFillStep, setAutoFillStep] = useState(0);
  const [autoFillUrl, setAutoFillUrl] = useState('');
  const [fallbackText, setFallbackText] = useState('');
  const [showFallback, setShowFallback] = useState(false);

  const [form, setForm] = useState<Partial<JobApplication>>({
    jobTitle: '',
    company: '',
    location: '',
    source: 'LinkedIn',
    link: '',
    salaryMin: undefined,
    salaryMax: undefined,
    currency: 'USD',
    description: '',
    workType: 'Remote',
    employmentType: 'Full-time',
    seniority: 'Mid-level',
    priority: 'Medium',
    status: 'Applied',
    notes: '',
    tags: [],
    appliedDate: new Date().toISOString().split('T')[0],
  });

  const [newTag, setNewTag] = useState('');

  const handleAddTag = () => {
    if (newTag && !form.tags?.includes(newTag)) {
      setForm({ ...form, tags: [...(form.tags || []), newTag] });
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setForm({ ...form, tags: form.tags?.filter(t => t !== tag) });
  };

  const handleAutoFill = async () => {
    if (!autoFillUrl && !showFallback) return;
    
    setAutoFillLoading(true);
    setAutoFillStep(1); // Reading job page

    try {
      // Simulate intermediate steps
      const progressInterval = setInterval(() => {
        setAutoFillStep(prev => prev < 3 ? prev + 1 : prev);
      }, 2500);

      // Call OpenRouter backend
      const result = await parseJobWithOpenRouter({ 
        url: autoFillUrl,
        text: fallbackText 
      });
      
      clearInterval(progressInterval);
      setAutoFillStep(4); // Filling form

      // Process result
      if (result) {
        setForm(prev => ({
          ...prev,
          link: autoFillUrl || prev.link,
          jobTitle: result.jobTitle || prev.jobTitle,
          company: result.company || prev.company,
          location: result.location || prev.location,
          description: result.description || prev.description,
          source: result.source || prev.source,
          workType: (result.workType as WorkType) || prev.workType,
          employmentType: (result.employmentType as EmploymentType) || prev.employmentType,
          notes: result.summary ? `Summary:\n${result.summary}\n\nRequirements:\n${result.requirements?.join(', ')}\n\nResponsibilities:\n${result.responsibilities?.join(', ')}` : prev.notes,
          tags: [...(prev.tags || []), ...(result.tags || [])].filter((v, i, a) => a.indexOf(v) === i) as string[],
        }));
        
        // Handle salary if string
        if (result.salaryRange) {
          const match = result.salaryRange.match(/(\d+)/g);
          if (match && match.length >= 2) {
            setForm(prev => ({ ...prev, salaryMin: Number(match[0]), salaryMax: Number(match[1]) }));
          } else if (match && match.length === 1) {
             setForm(prev => ({ ...prev, salaryMin: Number(match[0]) }));
          }
        }

        setTimeout(() => {
          toast.success('Job details filled successfully');
          setAutoFillLoading(false);
          setAutoFillStep(0);
        }, 600);
      }
    } catch (err: any) {
      console.error("[AutoFill Error]", err);
      setAutoFillLoading(false);
      setAutoFillStep(0);
      if (!showFallback) {
        toast.error('Failed to parse URL. Try manual description.');
        setShowFallback(true);
      } else {
        toast.error('Failed to parse description.');
      }
    }
  };

  const handleAiAnalyze = async () => {
    // ... kept old analyze for backwards compatibility if needed
    if (!form.description) {
      toast.error('Add a job description first for AI analysis');
      return;
    }
    setIsAiAnalyzing(true);
    
    try {
      const result = await aiExtractJobData({
        input: form.description,
        type: 'text',
        config: aiConfig
      });

      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setForm(prev => ({
        ...prev,
        aiSummary: result.description || 'Role focused on ' + (result.jobTitle || 'this position'),
        matchScore: Math.floor(Math.random() * 20) + 75,
        strengths: [result.jobTitle, 'Matching location'],
        missingSkills: ['Specific tech stack details'],
        statusProbability: 'Strong candidate profile',
        followUpRecommendation: 'Follow up within 3-5 days.',
        tags: [...(prev.tags || []), 'AI-Analyzed', result.source].filter((v, i, a) => a.indexOf(v) === i) as string[]
      }));
      
      toast.success('AI Analysis complete');
    } catch (err: any) {
      toast.error('AI Analysis failed. Check your AI configuration.');
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.jobTitle || !form.company) {
      toast.error('Job Title and Company are required.');
      return;
    }

    try {
      // @ts-ignore
      await addApplication(form);
      toast.success('Application added successfully!');
      navigate({ to: '/applications' });
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to save application.');
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 py-12 pb-32">
        <div className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate({ to: "/applications" })}
              className="h-9 w-9 rounded-full"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Add Job Application</h1>
              <p className="mt-1 text-muted-foreground">
                Track your career journey with AI-powered insights.
              </p>
            </div>
          </div>
          
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in duration-500">
          <div className={cn("grid grid-cols-1 gap-8", isAdvanced ? "lg:grid-cols-2" : "max-w-2xl mx-auto")}>
            
            {/* Left Column: Basic Info & Application Details */}
            <div className="space-y-8">
              <Section title="Basic Info" icon={User} description="Primary details about the role and company.">
                <div className="space-y-6">

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <FormField label="Job Title" required icon={Briefcase}>
                        <Input
                          placeholder="e.g. Senior Product Designer"
                          required
                          className="rounded-xl bg-background/50 border-border/60"
                          value={form.jobTitle}
                          onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
                        />
                      </FormField>
                    </div>

                    <FormField label="Company" required icon={Zap}>
                      <Input
                        placeholder="e.g. Stripe"
                        required
                        className="rounded-xl bg-background/50 border-border/60"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                      />
                    </FormField>

                    <FormField label="Location" icon={MapPin}>
                      <Input
                        placeholder="e.g. New York or Remote"
                        className="rounded-xl bg-background/50 border-border/60"
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                      />
                    </FormField>

                    {isAdvanced && (
                      <>
                        <FormField label="Work Type" icon={Clock}>
                          <Select 
                            value={form.workType} 
                            onValueChange={(val) => setForm({ ...form, workType: val as WorkType })}
                          >
                            <SelectTrigger className="rounded-xl bg-background/50 border-border/60">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              {WORK_TYPES.map(type => (
                                <SelectItem key={type} value={type}>{type}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormField>

                        <FormField label="Employment Type" icon={Briefcase}>
                          <Select 
                            value={form.employmentType} 
                            onValueChange={(val) => setForm({ ...form, employmentType: val as EmploymentType })}
                          >
                            <SelectTrigger className="rounded-xl bg-background/50 border-border/60">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              {EMPLOYMENT_TYPES.map(type => (
                                <SelectItem key={type} value={type}>{type}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormField>

                        <FormField label="Seniority Level" icon={GraduationCap}>
                          <Select 
                            value={form.seniority} 
                            onValueChange={(val) => setForm({ ...form, seniority: val as SeniorityLevel })}
                          >
                            <SelectTrigger className="rounded-xl bg-background/50 border-border/60">
                              <SelectValue placeholder="Select level" />
                            </SelectTrigger>
                            <SelectContent>
                              {SENIORITY_LEVELS.map(level => (
                                <SelectItem key={level} value={level}>{level}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormField>
                      </>
                    )}
                  </div>
                </div>
              </Section>

              <Section title="Application Details" icon={LinkIcon} description="Track where you found the job and its current state.">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <FormField label="Status" required icon={CheckCircle2}>
                    <Select 
                      value={form.status} 
                      onValueChange={(val) => setForm({ ...form, status: val as Status })}
                    >
                      <SelectTrigger className="rounded-xl bg-background/50 border-border/60">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUSES.map(status => (
                          <SelectItem key={status} value={status}>
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_COLOR[status] }} />
                              {status}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>

                  <FormField label="Source" icon={ExternalLink}>
                    <Select 
                      value={form.source} 
                      onValueChange={(val) => setForm({ ...form, source: val })}
                    >
                      <SelectTrigger className="rounded-xl bg-background/50 border-border/60">
                        <SelectValue placeholder="Select source" />
                      </SelectTrigger>
                      <SelectContent>
                        {SOURCES.map(source => (
                          <SelectItem key={source} value={source}>{source}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>

                  {isAdvanced && (
                    <>
                      <FormField label="Date Applied" icon={Calendar}>
                        <Input
                          type="date"
                          className="rounded-xl bg-background/50 border-border/60"
                          value={form.appliedDate}
                          onChange={(e) => setForm({ ...form, appliedDate: e.target.value })}
                        />
                      </FormField>

                      <FormField label="Next Follow Up" icon={Calendar}>
                        <Input
                          type="date"
                          className="rounded-xl bg-background/50 border-border/60"
                          value={form.nextFollowUp || ''}
                          onChange={(e) => setForm({ ...form, nextFollowUp: e.target.value })}
                        />
                      </FormField>
                    </>
                  )}
                </div>

                {/* Conditional Fields based on Status */}
                <div className="mt-6 space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                  {form.status === 'Rejected' && (
                    <FormField label="Rejection Reason" icon={AlertCircle}>
                      <Textarea 
                        placeholder="Any feedback or reasons provided..."
                        className="rounded-xl bg-destructive/5 border-destructive/20 focus:ring-destructive/10"
                        value={form.rejectionReason}
                        onChange={(e) => setForm({ ...form, rejectionReason: e.target.value })}
                      />
                    </FormField>
                  )}

                  {(form.status === 'Offer' || form.status === 'Accepted') && (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 p-4 rounded-2xl bg-primary/5 border border-primary/20">
                      <FormField label="Offered Salary" icon={DollarSign}>
                        <Input
                          type="number"
                          placeholder="e.g. 150000"
                          className="rounded-xl border-primary/20"
                          value={form.offeredSalary || ''}
                          onChange={(e) => setForm({ ...form, offeredSalary: Number(e.target.value) })}
                        />
                      </FormField>
                      <FormField label="Offer Deadline" icon={Calendar}>
                        <Input
                          type="date"
                          className="rounded-xl border-primary/20"
                          value={form.offerDeadline || ''}
                          onChange={(e) => setForm({ ...form, offerDeadline: e.target.value })}
                        />
                      </FormField>
                      <div className="sm:col-span-2">
                        <FormField label="Negotiation Notes" icon={MessageSquare}>
                          <Textarea 
                            placeholder="Counter-offer details, benefits discussed..."
                            className="rounded-xl border-primary/20"
                            value={form.negotiationNotes}
                            onChange={(e) => setForm({ ...form, negotiationNotes: e.target.value })}
                          />
                        </FormField>
                      </div>
                    </div>
                  )}

                  {(form.status === 'Interview' || form.status === 'Final Interview') && (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 p-4 rounded-2xl bg-primary/5 border border-primary/20">
                      <FormField label="Interview Date" icon={Calendar}>
                        <Input
                          type="datetime-local"
                          className="rounded-xl border-primary/20"
                          value={form.interviewDate || ''}
                          onChange={(e) => setForm({ ...form, interviewDate: e.target.value })}
                        />
                      </FormField>
                      <FormField label="Interviewer" icon={User}>
                        <Input
                          placeholder="Name of the interviewer"
                          className="rounded-xl border-primary/20"
                          value={form.interviewer || ''}
                          onChange={(e) => setForm({ ...form, interviewer: e.target.value })}
                        />
                      </FormField>
                      <div className="sm:col-span-2">
                        <FormField label="Meeting Link" icon={LinkIcon}>
                          <Input
                            placeholder="Zoom, Google Meet, etc."
                            className="rounded-xl border-primary/20"
                            value={form.meetingLink || ''}
                            onChange={(e) => setForm({ ...form, meetingLink: e.target.value })}
                          />
                        </FormField>
                      </div>
                    </div>
                  )}
                </div>
              </Section>
            </div>

            {/* Right Column: AI Features & Metadata (Advanced Only) */}
            {isAdvanced && (
              <div className="space-y-8 animate-in slide-in-from-right-4 duration-500">
                <Section title="AI Intelligence" icon={BrainCircuit} description="AI-powered analysis and recommendations.">
                  <div className="space-y-6">
                    {!form.aiSummary ? (
                      <div className="flex flex-col items-center justify-center py-10 px-4 border-2 border-dashed border-border/60 rounded-2xl bg-muted/30">
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                          <Sparkles className="h-6 w-6 text-primary" />
                        </div>
                        <p className="text-sm font-medium text-center">Analyze job to unlock AI insights</p>
                        <p className="text-xs text-muted-foreground text-center mt-1 mb-6">Match scores, skill gaps, and follow-up reminders.</p>
                        <Button 
                          type="button" 
                          onClick={handleAiAnalyze} 
                          disabled={isAiAnalyzing || !form.description}
                          className="rounded-xl px-6 gap-2"
                        >
                          {isAiAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <BrainCircuit className="h-4 w-4" />}
                          Run AI Analysis
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
                        <div className="p-4 rounded-2xl bg-primary/5 border border-primary/20 space-y-4">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold flex items-center gap-2">
                              <Zap className="h-4 w-4 text-amber-500 fill-amber-500" />
                              Match Compatibility
                            </span>
                            <Badge variant="outline" className="bg-background font-bold text-primary">
                              {form.matchScore}%
                            </Badge>
                          </div>
                          <Progress value={form.matchScore} className="h-2" />
                          <div className="text-xs text-muted-foreground italic">
                            "{form.statusProbability}"
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Role Summary</h4>
                            <p className="text-sm leading-relaxed text-foreground/90">{form.aiSummary}</p>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <h4 className="text-xs font-bold uppercase tracking-wider text-green-600 mb-2">Strengths</h4>
                              <ul className="space-y-1.5">
                                {form.strengths?.map((s, i) => (
                                  <li key={i} className="text-xs flex items-start gap-1.5">
                                    <div className="mt-1 h-1 w-1 rounded-full bg-green-500" />
                                    {s}
                                  </li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 mb-2">Skill Gaps</h4>
                              <ul className="space-y-1.5">
                                {form.missingSkills?.map((s, i) => (
                                  <li key={i} className="text-xs flex items-start gap-1.5">
                                    <div className="mt-1 h-1 w-1 rounded-full bg-amber-500" />
                                    {s}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="pt-2">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Key Skills</h4>
                            <div className="flex flex-wrap gap-1.5">
                              {form.skillsNeeded?.map((skill, i) => (
                                <Badge key={i} variant="secondary" className="bg-muted/50 border-border/40 text-[10px] py-0 px-2 h-5">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          
                          <div className="p-3 rounded-xl bg-muted/40 border border-border/50">
                            <div className="flex items-center gap-2 mb-1.5">
                              <Calendar className="h-3.5 w-3.5 text-primary" />
                              <span className="text-xs font-semibold">AI Recommendation</span>
                            </div>
                            <p className="text-xs text-muted-foreground">{form.followUpRecommendation}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </Section>

                <Section title="Compensation & Priority" icon={DollarSign} description="Salary expectations and how much you care.">
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <FormField label="Min Salary" icon={DollarSign}>
                        <Input
                          type="number"
                          placeholder="Min"
                          className="rounded-xl bg-background/50 border-border/60"
                          value={form.salaryMin || ''}
                          onChange={(e) => setForm({ ...form, salaryMin: Number(e.target.value) })}
                        />
                      </FormField>
                      <FormField label="Max Salary" icon={DollarSign}>
                        <Input
                          type="number"
                          placeholder="Max"
                          className="rounded-xl bg-background/50 border-border/60"
                          value={form.salaryMax || ''}
                          onChange={(e) => setForm({ ...form, salaryMax: Number(e.target.value) })}
                        />
                      </FormField>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <FormField label="Currency" icon={DollarSign}>
                        <Select 
                          value={form.currency} 
                          onValueChange={(val) => setForm({ ...form, currency: val as Currency })}
                        >
                          <SelectTrigger className="rounded-xl bg-background/50 border-border/60">
                            <SelectValue placeholder="USD" />
                          </SelectTrigger>
                          <SelectContent>
                            {CURRENCIES.map(curr => (
                              <SelectItem key={curr} value={curr}>{curr}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormField>

                      <FormField label="Priority" icon={AlertCircle}>
                        <Select 
                          value={form.priority} 
                          onValueChange={(val) => setForm({ ...form, priority: val as Priority })}
                        >
                          <SelectTrigger className="rounded-xl bg-background/50 border-border/60">
                            <SelectValue placeholder="Medium" />
                          </SelectTrigger>
                          <SelectContent>
                            {PRIORITIES.map(p => (
                              <SelectItem key={p} value={p}>
                                <div className="flex items-center gap-2">
                                  <div className={cn(
                                    "h-2 w-2 rounded-full",
                                    p === 'High' ? "bg-red-500" : p === 'Medium' ? "bg-amber-500" : "bg-blue-500"
                                  )} />
                                  {p}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormField>
                    </div>
                  </div>
                </Section>

                <Section title="Tags & Categories" icon={Tag} description="Group your applications with custom labels.">
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2 min-h-[32px]">
                      {form.tags?.map(tag => (
                        <Badge 
                          key={tag} 
                          variant="secondary" 
                          className="rounded-lg pl-2 pr-1 py-1 gap-1 group bg-background border-border/60 hover:border-primary/40 transition-colors"
                        >
                          {tag}
                          <button 
                            type="button" 
                            onClick={() => handleRemoveTag(tag)}
                            className="p-0.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                          >
                            <Plus className="h-3 w-3 rotate-45" />
                          </button>
                        </Badge>
                      ))}
                      {(!form.tags || form.tags.length === 0) && (
                        <span className="text-xs text-muted-foreground italic py-1">No tags added yet...</span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add tag (e.g. Remote, SaaS)"
                        className="rounded-xl bg-background/50 border-border/60 h-9"
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                      />
                      <Button type="button" variant="outline" size="sm" className="rounded-xl" onClick={handleAddTag}>
                        Add
                      </Button>
                    </div>
                  </div>
                </Section>
              </div>
            )}
          </div>

          <div className={cn("space-y-8", !isAdvanced && "max-w-2xl mx-auto")}>
            <Section title="Private Notes" icon={MessageSquare} description="Internal thoughts and follow-up reminders.">
              <Textarea
                placeholder="Interview notes, recruiter contact details, preparation reminders..."
                className="min-h-[120px] rounded-2xl bg-background/50 border-border/60 resize-none p-4"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </Section>
          </div>

          {/* Sticky Action Bar */}
          <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-md border-t border-border/60 py-4 px-6 z-50 shadow-lg animate-in slide-in-from-bottom-full duration-500">
            <div className="mx-auto max-w-5xl flex items-center justify-between">
              <div className="hidden md:block">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs font-medium text-muted-foreground">Ready to save your career progress</span>
                </div>
              </div>
              <div className="flex items-center gap-4 w-full md:w-auto">
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="rounded-xl flex-1 md:flex-initial"
                  onClick={() => navigate({ to: "/applications" })}
                >
                  Cancel
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  className="rounded-xl hidden sm:flex"
                  onClick={handleSubmit}
                >
                  Save & Add Another
                </Button>
                <Button 
                  type="submit" 
                  className="rounded-xl px-8 shadow-md shadow-primary/20 bg-primary hover:bg-primary/90 flex-1 md:flex-initial gap-2"
                >
                  Save Application
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
