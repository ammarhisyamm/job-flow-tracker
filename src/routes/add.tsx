import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { STATUSES } from "@/lib/dummy-data";
import { Link2, Sparkles, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/add")({
  component: AddPage,
});

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:border-foreground/30";

function AddPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"link" | "manual">("link");
  const [link, setLink] = useState("");
  const [parsing, setParsing] = useState(false);
  const [form, setForm] = useState({
    jobTitle: "",
    company: "",
    source: "",
    link: "",
    location: "",
    workType: "Remote",
    employmentType: "Full-time",
    salary: "",
    description: "",
    notes: "",
    status: "Saved",
  });

  const update = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleParse = () => {
    if (!link) return;
    setParsing(true);
    setTimeout(() => {
      try {
        const host = new URL(link).hostname.replace("www.", "");
        setForm((f) => ({
          ...f,
          link,
          source: host,
          jobTitle: f.jobTitle || "Imported job",
          company: f.company || host.split(".")[0],
        }));
      } catch {
        // invalid URL
      }
      setParsing(false);
      setMode("manual");
    }, 600);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/applications" });
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl">
        <button
          onClick={() => navigate({ to: "/applications" })}
          className="mb-4 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3 w-3" /> Back
        </button>
        <h1 className="text-2xl font-semibold tracking-tight">Add application</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Paste a job link or enter the details manually
        </p>

        <div className="mt-6 inline-flex rounded-md border bg-card p-1">
          <button
            onClick={() => setMode("link")}
            className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === "link" ? "bg-foreground text-background" : "text-muted-foreground"
            }`}
          >
            <Link2 className="h-3.5 w-3.5" /> From link
          </button>
          <button
            onClick={() => setMode("manual")}
            className={`flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
              mode === "manual" ? "bg-foreground text-background" : "text-muted-foreground"
            }`}
          >
            Manual
          </button>
        </div>

        {mode === "link" && (
          <div
            className="mt-6 rounded-xl border bg-card p-6"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <Field label="Job posting URL">
              <input
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https://linkedin.com/jobs/view/…"
                className={inputCls}
              />
            </Field>
            <button
              onClick={handleParse}
              disabled={!link || parsing}
              className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {parsing ? "Reading link…" : "Auto-fill from link"}
            </button>
            <p className="mt-3 text-xs text-muted-foreground">
              We'll extract company, title, and location when available. You can edit
              everything afterwards.
            </p>
          </div>
        )}

        {mode === "manual" && (
          <form
            onSubmit={handleSubmit}
            className="mt-6 space-y-4 rounded-xl border bg-card p-6"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Job title">
                <input
                  required
                  value={form.jobTitle}
                  onChange={(e) => update("jobTitle", e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Company">
                <input
                  required
                  value={form.company}
                  onChange={(e) => update("company", e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Source">
                <input
                  value={form.source}
                  onChange={(e) => update("source", e.target.value)}
                  placeholder="LinkedIn, Indeed, …"
                  className={inputCls}
                />
              </Field>
              <Field label="Job link">
                <input
                  value={form.link}
                  onChange={(e) => update("link", e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Location">
                <input
                  value={form.location}
                  onChange={(e) => update("location", e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Salary range">
                <input
                  value={form.salary}
                  onChange={(e) => update("salary", e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Work type">
                <select
                  value={form.workType}
                  onChange={(e) => update("workType", e.target.value)}
                  className={inputCls}
                >
                  <option>Remote</option>
                  <option>Hybrid</option>
                  <option>On-site</option>
                </select>
              </Field>
              <Field label="Employment type">
                <select
                  value={form.employmentType}
                  onChange={(e) => update("employmentType", e.target.value)}
                  className={inputCls}
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Internship</option>
                </select>
              </Field>
              <Field label="Status">
                <select
                  value={form.status}
                  onChange={(e) => update("status", e.target.value)}
                  className={inputCls}
                >
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Job description">
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label="Notes">
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                className={inputCls}
              />
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => navigate({ to: "/applications" })}
                className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-accent"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background hover:opacity-90"
              >
                Save application
              </button>
            </div>
          </form>
        )}
      </div>
    </AppLayout>
  );
}
