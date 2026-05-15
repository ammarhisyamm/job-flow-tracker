import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { STATUSES, STATUS_COLOR } from "@/lib/dummy-data";

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Customize how JobTrack looks and behaves
        </p>

        <section
          className="mt-6 rounded-xl border bg-card p-6"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <h2 className="text-sm font-semibold">Application statuses</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Statuses available across your applications
          </p>
          <div className="mt-4 space-y-2">
            {STATUSES.map((s) => (
              <div
                key={s}
                className="flex items-center justify-between rounded-md border px-3 py-2"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: STATUS_COLOR[s] }}
                  />
                  <span className="text-sm">{s}</span>
                </div>
                <span className="text-xs text-muted-foreground">Default</span>
              </div>
            ))}
          </div>
        </section>

        <section
          className="mt-6 rounded-xl border bg-card p-6"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <h2 className="text-sm font-semibold">Preferences</h2>
          <div className="mt-4 flex items-center justify-between">
            <div>
              <div className="text-sm">Email notifications</div>
              <div className="text-xs text-muted-foreground">
                Get reminded about follow-ups
              </div>
            </div>
            <input type="checkbox" className="h-4 w-4" defaultChecked />
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
