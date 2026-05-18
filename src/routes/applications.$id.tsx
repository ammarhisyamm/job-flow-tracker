import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useApplicationStore } from "@/lib/store";
import { STATUSES } from "@/lib/dummy-data";
import { type Status, type JobApplication } from "@/lib/types";
import {
  ArrowLeft,
  ExternalLink,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  Bell,
  Trash2,
  MessageSquare,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { STATUS_COLOR } from "@/lib/dummy-data";

export const Route = createFileRoute("/applications/$id")({
  loader: ({ params }) => {
    return { id: params.id };
  },
  notFoundComponent: () => (
    <AppLayout>
      <div className="mx-auto max-w-3xl py-12 text-center">
        <h1 className="text-xl font-semibold">Application not found</h1>
        <Link to="/applications" className="mt-4 inline-block text-sm underline">
          Back to applications
        </Link>
      </div>
    </AppLayout>
  ),
  component: DetailPage,
});

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 py-2">
      <Icon className="mt-0.5 h-4 w-4 text-muted-foreground" />
      <div className="flex-1">
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="text-sm">{value}</div>
      </div>
    </div>
  );
}

function DetailPage() {
  const { id } = Route.useLoaderData();
  const navigate = useNavigate();
  const applications = useApplicationStore((state) => state.applications);
  const updateApplication = useApplicationStore((state) => state.updateApplication);
  const updateStatus = useApplicationStore((state) => state.updateStatus);
  const deleteApplication = useApplicationStore((state) => state.deleteApplication);
  
  const app = applications.find((a) => a.id === id);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<JobApplication>>({});

  useEffect(() => {
    if (app) setEditForm(app);
  }, [app]);

  if (!app) {
    return (
      <AppLayout>
        <div className="mx-auto max-w-3xl py-12 text-center">
          <h1 className="text-xl font-semibold">Application not found</h1>
          <Link to="/applications" className="mt-4 inline-block text-sm underline">
            Back to applications
          </Link>
        </div>
      </AppLayout>
    );
  }

  const handleStatusChange = async (newStatus: Status) => {
    try {
      await updateStatus(app.id, newStatus);
      toast.success(`Status updated to ${newStatus}`);
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to update status.');
    }
  };

  const handleSave = async () => {
    try {
      await updateApplication(app.id, editForm);
      setIsEditing(false);
      toast.success("Application updated");
    } catch (err: any) {
      toast.error(err?.message ?? 'Failed to update application.');
    }
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this application?")) {
      try {
        await deleteApplication(app.id);
        toast.success("Application deleted");
        navigate({ to: "/applications" });
      } catch (err: any) {
        toast.error(err?.message ?? 'Failed to delete application.');
      }
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/applications"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Applications
          </Link>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(!isEditing)}
              className="rounded-xl"
            >
              {isEditing ? "Cancel" : "Edit Details"}
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-2xl">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this application?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to remove <strong>{app.jobTitle}</strong> at <strong>{app.company}</strong>? 
                    This action is permanent and all history will be lost.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleDelete}
                    className="rounded-xl bg-destructive hover:bg-destructive/90"
                  >
                    Delete Forever
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-card rounded-2xl border border-border/60 p-8 shadow-sm">
              {isEditing ? (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Job Title</Label>
                      <Input 
                        value={editForm.jobTitle} 
                        onChange={e => setEditForm({...editForm, jobTitle: e.target.value})} 
                        className="rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Company</Label>
                      <Input 
                        value={editForm.company} 
                        onChange={e => setEditForm({...editForm, company: e.target.value})} 
                        className="rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Location</Label>
                      <Input 
                        value={editForm.location} 
                        onChange={e => setEditForm({...editForm, location: e.target.value})} 
                        className="rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Job Link</Label>
                      <Input 
                        value={editForm.link} 
                        onChange={e => setEditForm({...editForm, link: e.target.value})} 
                        className="rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button onClick={handleSave} className="rounded-xl px-6">Save Changes</Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h1 className="text-3xl font-bold tracking-tight text-foreground">{app.jobTitle}</h1>
                      <div className="mt-2 flex items-center gap-2 text-muted-foreground">
                        <span className="font-medium text-foreground/80">{app.company}</span>
                        <span>•</span>
                        <span>{app.location}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Select value={app.status} onValueChange={(val) => handleStatusChange(val as Status)}>
                        <SelectTrigger className="h-9 border-none bg-muted/40 hover:bg-muted/60 transition-colors rounded-xl px-4">
                          <StatusBadge status={app.status} />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUSES.map(s => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 mt-4 pt-6 border-t border-border/40">
                    <InfoRow icon={Briefcase} label="Employment Type" value={`${app.workType} · ${app.employmentType}`} />
                    <InfoRow icon={DollarSign} label="Salary Range" value={app.salaryMin ? `${app.currency} ${app.salaryMin.toLocaleString()} - ${app.salaryMax?.toLocaleString() || '?'}` : "Not specified"} />
                    <InfoRow icon={Calendar} label="Applied Date" value={app.appliedDate} />
                    <InfoRow icon={Bell} label="Priority" value={app.priority} />
                  </div>

                  {app.link && (
                    <div className="pt-6">
                      <a
                        href={app.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                      >
                        <ExternalLink className="h-4 w-4" /> View Original Job Posting
                      </a>
                    </div>
                  )}
                </div>
              )}
            </section>

            <section className="bg-card rounded-2xl border border-border/60 p-8 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-primary" /> Private Notes
                </h2>
              </div>
              {isEditing ? (
                <Textarea 
                  value={editForm.notes} 
                  onChange={e => setEditForm({...editForm, notes: e.target.value})} 
                  placeholder="Interview feedback, salary discussions, or personal reminders..."
                  className="min-h-[200px] rounded-2xl bg-muted/20 p-4 resize-none border-border/40"
                />
              ) : (
                <div className="text-sm leading-relaxed text-muted-foreground bg-muted/10 p-6 rounded-2xl border border-border/20 italic">
                  {app.notes || "No notes added yet. Use the edit button to add some."}
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            <section className="bg-card rounded-2xl border border-border/60 p-6 shadow-sm">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-6">Status History</h3>
              <div className="space-y-6 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[1px] before:bg-border/60">
                {app.history.map((h: { status: Status; date: string }, i: number) => (
                  <div key={i} className="flex items-start gap-4 relative">
                    <div className="mt-1.5 h-6 w-6 rounded-full border-4 border-background bg-muted flex items-center justify-center z-10">
                      <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: STATUS_COLOR[h.status] }} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold">{h.status}</div>
                      <div className="text-xs text-muted-foreground">{h.date}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-card rounded-2xl border border-border/60 p-6 shadow-sm bg-primary/5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-primary/80 mb-4">Quick Insights</h3>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-background border border-border/40">
                  <div className="text-xs text-muted-foreground mb-1">Match Compatibility</div>
                  <div className="flex items-end justify-between">
                    <div className="text-2xl font-bold">{app.matchScore || '??'}%</div>
                    <Badge variant="outline" className="mb-1">{app.priority} Priority</Badge>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
