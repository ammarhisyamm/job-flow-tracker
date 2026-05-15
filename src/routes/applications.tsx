import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { APPLICATIONS, STATUSES, type Status } from "@/lib/dummy-data";
import { Search, Plus, Inbox } from "lucide-react";

export const Route = createFileRoute("/applications")({
  component: ApplicationsPage,
});

function ApplicationsPage() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Status | "All">("All");

  const filtered = APPLICATIONS.filter((a) => {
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
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Applications</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {filtered.length} of {APPLICATIONS.length} applications
            </p>
          </div>
          <Link
            to="/add"
            className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Add application
          </Link>
        </div>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, company, or source"
              className="w-full rounded-md border bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-foreground/30"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as Status | "All")}
            className="rounded-md border bg-background px-3 py-2 text-sm outline-none focus:border-foreground/30"
          >
            <option value="All">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <div
            className="flex flex-col items-center justify-center rounded-xl border bg-card py-16 text-center"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <Inbox className="h-8 w-8 text-muted-foreground" />
            <p className="mt-3 text-sm font-medium">No applications found</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Try a different search or add a new application.
            </p>
          </div>
        ) : (
          <div
            className="overflow-hidden rounded-xl border bg-card"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Job</th>
                  <th className="px-4 py-3 text-left font-medium">Company</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Type</th>
                  <th className="px-4 py-3 text-left font-medium">Source</th>
                  <th className="px-4 py-3 text-left font-medium">Applied</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((a) => (
                  <tr
                    key={a.id}
                    className="cursor-pointer transition-colors hover:bg-accent/40"
                  >
                    <td className="px-4 py-3">
                      <Link
                        to="/applications/$id"
                        params={{ id: a.id }}
                        className="font-medium hover:underline"
                      >
                        {a.jobTitle}
                      </Link>
                      <div className="text-xs text-muted-foreground">{a.location}</div>
                    </td>
                    <td className="px-4 py-3">{a.company}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{a.workType}</td>
                    <td className="px-4 py-3 text-muted-foreground">{a.source}</td>
                    <td className="px-4 py-3 text-muted-foreground">{a.appliedDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
