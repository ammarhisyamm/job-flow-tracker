import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useApplicationStore } from "@/lib/store";
import { STATUSES, STATUS_COLOR } from "@/lib/dummy-data";
import { Status } from "@/lib/types";
import { Search, Plus, Inbox, Loader2, MoreVertical, ExternalLink, Trash2 } from "lucide-react";
import { toast } from "sonner";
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

export const Route = createFileRoute("/applications")({
  component: ApplicationsPage,
});

function ApplicationsPage() {
  const applications = useApplicationStore((state) => state.applications);
  const loading = useApplicationStore((state) => state.loading);
  const synced = useApplicationStore((state) => state.synced);
  const loadApplications = useApplicationStore((state) => state.loadApplications);
  const updateStatus = useApplicationStore((state) => state.updateStatus);
  const deleteApplication = useApplicationStore((state) => state.deleteApplication);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Status | "All">("All");

  useEffect(() => {
    if (!synced) {
      loadApplications();
    }
  }, [synced, loadApplications]);

  const handleStatusChange = async (id: string, newStatus: Status) => {
    try {
      await updateStatus(id, newStatus);
      toast.success(`Updated to ${newStatus}`);
    } catch (err: any) {
      toast.error(err?.message || "Failed to update status");
    }
  };

  const filtered = applications.filter((a) => {
    const q = query.toLowerCase();
    const matchesQuery =
      !q ||
      a.jobTitle.toLowerCase().includes(q) ||
      a.company.toLowerCase().includes(q) ||
      a.source.toLowerCase().includes(q);
    const matchesStatus = statusFilter === "All" || a.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Applications</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage and track your active job search.
            </p>
          </div>
          <Link
            to="/add"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-all active:scale-95"
          >
            <Plus className="h-4 w-4" /> Add Application
          </Link>
        </div>

        <div className="mb-6 flex flex-col gap-4 sm:flex-row items-center">
          <div className="relative flex-1 w-full">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by role, company, or source..."
              className="w-full rounded-xl border border-border/60 bg-background py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary/10 transition-all"
            />
          </div>
          <div className="w-full sm:w-auto">
            <Select 
              value={statusFilter} 
              onValueChange={(val) => setStatusFilter(val as Status | "All")}
            >
              <SelectTrigger className="w-full sm:w-[180px] rounded-xl border-border/60">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading && applications.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border/60 bg-muted/30">
            <Loader2 className="h-8 w-8 animate-spin text-primary/60" />
            <p className="text-sm font-medium text-muted-foreground">Syncing your data...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex h-80 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border/60 bg-muted/20">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
              <Inbox className="h-8 w-8 text-muted-foreground/60" />
            </div>
            <div className="text-center">
              <p className="text-base font-semibold text-foreground">No applications found</p>
              <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filters.</p>
            </div>
            <Button variant="outline" className="rounded-xl mt-2" onClick={() => { setQuery(""); setStatusFilter("All"); }}>
              Clear All Filters
            </Button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border/40 bg-muted/30 text-muted-foreground/80">
                    <th className="px-6 py-4 text-left font-semibold w-16">#</th>
                    <th className="px-6 py-4 text-left font-semibold">Job Title</th>
                    <th className="px-6 py-4 text-left font-semibold">Company</th>
                    <th className="px-6 py-4 text-left font-semibold">Status</th>
                    <th className="px-6 py-4 text-left font-semibold hidden md:table-cell">Type</th>
                    <th className="px-6 py-4 text-left font-semibold hidden lg:table-cell">Source</th>
                    <th className="px-6 py-4 text-left font-semibold">Applied</th>
                    <th className="px-6 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/40">
                  {filtered.map((a, index) => (
                    <tr
                      key={a.id}
                      className="group transition-colors hover:bg-muted/30"
                    >
                      <td className="px-6 py-4 text-muted-foreground font-medium">{index + 1}</td>
                      <td className="px-6 py-4">
                        <Link
                          to="/applications/$id"
                          params={{ id: a.id }}
                          className="font-semibold text-foreground hover:text-primary transition-colors block"
                        >
                          {a.jobTitle}
                        </Link>
                        <div className="text-xs text-muted-foreground mt-0.5">{a.location}</div>
                      </td>
                      <td className="px-6 py-4 font-medium text-foreground/80">{a.company}</td>
                      <td className="px-6 py-4">
                        <Select 
                          value={a.status} 
                          onValueChange={(val) => handleStatusChange(a.id, val as Status)}
                        >
                          <SelectTrigger className="h-8 border-none bg-transparent p-0 hover:bg-transparent shadow-none focus:ring-0">
                            <StatusBadge status={a.status} />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUSES.map((s) => (
                              <SelectItem key={s} value={s}>
                                <div className="flex items-center gap-2">
                                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_COLOR[s] }} />
                                  {s}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground hidden md:table-cell">
                        <Badge variant="outline" className="rounded-lg font-normal bg-background/50 border-border/60">
                          {a.workType}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-muted-foreground hidden lg:table-cell">{a.source}</td>
                      <td className="px-6 py-4 text-muted-foreground tabular-nums">{a.appliedDate}</td>
                      <td className="px-6 py-4 text-right">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <button 
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors opacity-0 group-hover:opacity-100"
                              title="Delete application"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-2xl">
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete the application for <strong>{a.jobTitle}</strong> at <strong>{a.company}</strong>.
                                This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
                              <AlertDialogAction 
                                onClick={() => deleteApplication(a.id)}
                                className="rounded-xl bg-destructive hover:bg-destructive/90"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

// Helper components missing from imports but used in the UI
function Badge({ children, className }: any) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium border ${className}`}>
      {children}
    </span>
  );
}

function Button({ children, variant, onClick, className }: any) {
  return (
    <button 
      onClick={onClick}
      className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors border ${className} ${variant === 'outline' ? 'bg-background hover:bg-accent' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}
    >
      {children}
    </button>
  );
}
