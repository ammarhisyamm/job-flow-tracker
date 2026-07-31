import { createFileRoute, Link } from '@tanstack/react-router';
import { AppLayout } from '@/components/AppLayout';
import { STATUSES, STATUS_COLOR } from '@/lib/dummy-data';
import { useApplicationStore } from '@/lib/store';
import { useAuthStore } from '@/lib/auth-store';
import { AiProvider, AiConfig } from '@/lib/types';
import { aiTestConnection } from '@/lib/ai-service';
import { toast } from 'sonner';
import { useState } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
});

const PROVIDERS: { value: AiProvider; label: string; models: string[] }[] = [
  {
    value: 'ollama-free',
    label: 'Ollama (Free / Community)',
    models: ['llama3.2:3b', 'mistral:latest', 'deepseek-r1:latest', 'qwen2.5:latest'],
  },
  {
    value: 'openai',
    label: 'OpenAI',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4-turbo'],
  },
  {
    value: 'openrouter',
    label: 'OpenRouter (multi-provider)',
    models: [
      'openai/gpt-4o-mini',
      'anthropic/claude-3.5-sonnet',
      'google/gemini-flash-1.5',
      'meta-llama/llama-3-70b-instruct',
    ],
  },
  {
    value: 'anthropic',
    label: 'Anthropic (via OpenRouter)',
    models: ['anthropic/claude-3.5-sonnet'],
  },
];

const inputCls =
  'w-full rounded-md border bg-background px-3 py-2 text-sm outline-none focus:border-foreground/30';

function SettingsPage() {
  const aiConfig = useApplicationStore((state) => state.aiConfig);
  const setAiConfig = useApplicationStore((state) => state.setAiConfig);
  const [testing, setTesting] = useState(false);

  const currentProvider = PROVIDERS.find((p) => p.value === aiConfig.provider) ?? PROVIDERS[0];

  const handleProviderChange = (provider: AiProvider) => {
    const p = PROVIDERS.find((x) => x.value === provider)!;
    setAiConfig({ provider, model: p.models[0] });
  };

  const handleSave = () => {
    toast.success('AI configuration saved!');
  };

  const handleTest = async () => {
    setTesting(true);
    try {
      const model = await (aiTestConnection as any)({ data: aiConfig });
      toast.success(`Connection OK! Model: ${model}`);
    } catch (err: any) {
      toast.error(err?.message ?? 'Connection failed.');
    } finally {
      setTesting(false);
    }
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all application data? This cannot be undone.')) {
      useApplicationStore.setState({ applications: [] });
      toast.success('All data cleared');
    }
  };

  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch (err: any) {
      toast.error(err?.message ?? 'Sign out failed.');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Customize how JobTrack looks and behaves
        </p>

        {/* Account */}
        <section
          className="mt-6 rounded-xl border bg-card p-6"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <h2 className="text-sm font-semibold">Account</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Signed in as {user?.email ?? 'unknown'}
          </p>
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/20 disabled:opacity-60"
          >
            {signingOut && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign out
          </button>
        </section>

        {/* AI Configuration Section Removed */}

        {/* Application statuses */}
        <section
          className="mt-6 rounded-xl border bg-card p-6"
          style={{ boxShadow: 'var(--shadow-card)' }}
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

        {/* Preferences */}
        <section
          className="mt-6 rounded-xl border bg-card p-6"
          style={{ boxShadow: 'var(--shadow-card)' }}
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

        {/* Danger zone */}
        <section
          className="mt-6 rounded-xl border bg-card p-6"
          style={{ boxShadow: 'var(--shadow-card)' }}
        >
          <h2 className="text-sm font-semibold text-destructive">Danger zone</h2>
          <p className="mt-1 text-xs text-muted-foreground">Irreversible actions for your data</p>
          <div className="mt-4">
            <button
              onClick={handleClearData}
              className="rounded-md bg-destructive/10 px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/20"
            >
              Clear all application data
            </button>
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
