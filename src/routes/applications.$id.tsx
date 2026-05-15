import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { APPLICATIONS, STATUSES, type Status } from "@/lib/dummy-data";
import {
  ArrowLeft,
  ExternalLink,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  Bell,
} from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/applications/$id")({
  loader: ({ params }) => {
    const app = APPLICATIONS.find((a) => a.id === params.id);
    if (!app) throw notFound();
    return app;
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
  errorComponent: ({ error }) => (
    <AppLayout>
      <div className="mx-auto max-w-3xl py-12 text-center">
        <p className="text-sm text-muted-foreground">{error.message}</p>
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
  icon: typeof MapPin;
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
  const app = Route.useLoaderData();
  const [status, setStatus] = useState<Status>(app.status);

  return (
    <AppLayout>
      <div className="mx-auto max-w-5xl">
        <Link
          to="/applications"
          className="mb-4 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Applications
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{app.jobTitle}</h1>
            <div className="mt-1 text-sm text-muted-foreground">
              {app.company} · {app.location}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Status)}
              className="rounded-md border bg-background px-3 py-1.5 text-sm outline-none focus:border-foreground/30"
            >
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <StatusBadge status={status} />
          </div>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section
              className="rounded-xl border bg-card p-5"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <h2 className="text-sm font-semibold">Job information</h2>
              <div className="mt-3 divide-y">
                <InfoRow icon={MapPin} label="Location" value={app.location} />
                <InfoRow icon={Briefcase} label="Type" value={`${app.workType} · ${app.employmentType}`} />
                <InfoRow icon={DollarSign} label="Salary" value={app.salary || "—"} />
                <InfoRow icon={Calendar} label="Applied date" value={app.appliedDate} />
              </div>
              {app.link && (
                <a
                  href={app.link}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
                >
                  <ExternalLink className="h-3 w-3" /> Open job posting ({app.source})
                </a>
              )}
            </section>

            <section
              className="rounded-xl border bg-card p-5"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <h2 className="text-sm font-semibold">Description</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {app.description || "No description added."}
              </p>
            </section>

            <section
              className="rounded-xl border bg-card p-5"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <h2 className="text-sm font-semibold">Notes</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {app.notes || "No notes yet."}
              </p>
            </section>
          </div>

          <div className="space-y-6">
            <section
              className="rounded-xl border bg-card p-5"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <h2 className="text-sm font-semibold">Status history</h2>
              <ol className="mt-4 space-y-3">
                {app.history.map((h: { status: Status; date: string }, i: number) => (
                  <li key={i} className="flex items-center justify-between">
                    <StatusBadge status={h.status} />
                    <span className="text-xs text-muted-foreground">{h.date}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section
              className="rounded-xl border bg-card p-5"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <h2 className="text-sm font-semibold">Follow-up reminder</h2>
              <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                <Bell className="h-4 w-4" />
                No reminder set
              </div>
              <button className="mt-3 w-full rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-accent">
                Add reminder
              </button>
            </section>

            <section
              className="rounded-xl border bg-card p-5"
              style={{ boxShadow: "var(--shadow-card)" }}
            >
              <h2 className="text-sm font-semibold">Documents</h2>
              <p className="mt-3 text-xs text-muted-foreground">
                No documents attached yet.
              </p>
            </section>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
