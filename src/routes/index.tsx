import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { StatusBadge } from "@/components/StatusBadge";
import { useApplicationStore } from "@/lib/store";
import { STATUSES } from "@/lib/dummy-data";
import { Briefcase, CalendarCheck, CheckCircle2, XCircle, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/")({
  component: DashboardPage,
});

function StatCard({
  label,
  value,
  icon: Icon,
  hint,
}: {
  label: string;
  value: number | string;
  icon: any;
  hint?: string;
}) {
  return (
    <div
      className="rounded-xl border bg-card p-5"
      style={{ boxShadow: "var(--shadow-card)" }}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function DashboardPage() {
  const applications = useApplicationStore((state) => state.applications);
  const loading = useApplicationStore((state) => state.loading);
  
  const total = applications.length;
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const thisWeek = applications.filter(
    (a) => new Date(a.appliedDate).getTime() >= oneWeekAgo,
  ).length;
  const interviews = applications.filter((a) => a.status === "Interview").length;
  const rejected = applications.filter((a) => a.status === "Rejected").length;
  const accepted = applications.filter((a) => a.status === "Accepted").length;

  const pipeline = STATUSES.map((s) => ({
    status: s,
    count: applications.filter((a) => a.status === s).length,
  }));

  const recent = [...applications]
    .sort((a, b) => +new Date(b.appliedDate) - +new Date(a.appliedDate))
    .slice(0, 5);

  // Chart data for last 30 days
  const chartData = Array.from({ length: 30 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (29 - i));
    const dateStr = d.toISOString().split("T")[0];
    return {
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      count: applications.filter((a) => a.appliedDate === dateStr).length,
    };
  });

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Overview of your job search progress
          </p>
        </div>

        {loading && applications.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
            <span className="ml-3 text-sm text-muted-foreground">Syncing with Supabase...</span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
              <div className="col-span-2 sm:col-span-1 md:col-span-1">
                <StatCard label="Total" value={total} icon={Briefcase} />
              </div>
              <StatCard label="This week" value={thisWeek} icon={CalendarCheck} />
              <StatCard label="Interviews" value={interviews} icon={CalendarCheck} />
              <StatCard label="Rejected" value={rejected} icon={XCircle} />
              <StatCard label="Accepted" value={accepted} icon={CheckCircle2} />
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-3">
              <div
                className="rounded-xl border bg-card p-5 lg:col-span-2"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <h2 className="text-sm font-semibold">Applications trend</h2>
                <div className="mt-4 h-[200px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--foreground)" stopOpacity={0.1} />
                          <stop offset="95%" stopColor="var(--foreground)" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                      <XAxis
                        dataKey="date"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                        minTickGap={30}
                      />
                      <YAxis hide />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke="var(--foreground)"
                        fillOpacity={1}
                        fill="url(#colorCount)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div
                className="rounded-xl border bg-card p-5 lg:col-span-1"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <h2 className="text-sm font-semibold">Status pipeline</h2>
                <div className="mt-4 space-y-3">
                  {pipeline.map((p) => (
                    <div key={p.status} className="flex items-center justify-between">
                      <StatusBadge status={p.status} />
                      <span className="text-sm font-medium tabular-nums">{p.count}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div
                className="rounded-xl border bg-card p-5 lg:col-span-3"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Recent applications</h2>
                  <Link
                    to="/applications"
                    className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                  >
                    View all <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
                <div className="mt-4 divide-y">
                  {recent.map((a) => (
                    <Link
                      key={a.id}
                      to="/applications/$id"
                      params={{ id: a.id }}
                      className="flex items-center justify-between py-3 hover:bg-accent/40 -mx-2 px-2 rounded-md transition-colors"
                    >
                      <div>
                        <div className="text-sm font-medium">{a.jobTitle}</div>
                        <div className="text-xs text-muted-foreground">
                          {a.company} · {a.location}
                        </div>
                      </div>
                      <StatusBadge status={a.status} />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}
