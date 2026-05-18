import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { JobApplication, Status, AiConfig, AiProvider } from './types';

export type { JobApplication, Status, AiConfig, AiProvider };
import {
  fetchApplications,
  insertApplication,
  updateApplicationDb,
  updateStatusDb,
  deleteApplicationDb,
} from './db';

interface ApplicationStore {
  // ── Data ──────────────────────────────────────────
  applications: JobApplication[];
  loading: boolean;
  synced: boolean; // true once first Supabase fetch has completed

  // ── AI config (local only) ─────────────────────
  aiConfig: AiConfig;

  // ── Actions ───────────────────────────────────────
  loadApplications: () => Promise<void>;
  addApplication: (application: Omit<JobApplication, 'id' | 'appliedDate' | 'history'>) => Promise<void>;
  updateApplication: (id: string, updates: Partial<JobApplication>) => Promise<void>;
  updateStatus: (id: string, status: Status) => Promise<void>;
  deleteApplication: (id: string) => Promise<void>;
  setAiConfig: (config: Partial<AiConfig>) => void;
}

export const useApplicationStore = create<ApplicationStore>()(
  persist(
    (set, get) => ({
      applications: [],
      loading: false,
      synced: false,
      aiConfig: {
        provider: 'ollama-free',
        apiKey: '',
        model: 'llama3.2:3b',
      },

      loadApplications: async () => {
        set({ loading: true });
        try {
          const apps = await fetchApplications();
          set({ applications: apps, synced: true });
        } catch (err) {
          console.error('[Store] Failed to load applications:', err);
        } finally {
          set({ loading: false });
        }
      },

      addApplication: async (app) => {
        const today = new Date().toISOString().split('T')[0];
        const newApp: Omit<JobApplication, 'id'> = {
          ...app,
          appliedDate: today,
          history: [{ status: app.status, date: today }],
        };

        // Optimistic update
        const tempId = `temp-${Math.random().toString(36).slice(2)}`;
        const optimistic: JobApplication = { id: tempId, ...newApp };
        set((state) => ({ applications: [optimistic, ...state.applications] }));

        try {
          const saved = await insertApplication(newApp);
          // Replace temp entry with real DB record
          set((state) => ({
            applications: state.applications.map((a) =>
              a.id === tempId ? saved : a
            ),
          }));
        } catch (err) {
          // Roll back on failure
          set((state) => ({
            applications: state.applications.filter((a) => a.id !== tempId),
          }));
          throw err;
        }
      },

      updateApplication: async (id, updates) => {
        // Optimistic
        set((state) => ({
          applications: state.applications.map((app) =>
            app.id === id ? { ...app, ...updates } : app
          ),
        }));
        try {
          await updateApplicationDb(id, updates);
        } catch (err) {
          await get().loadApplications(); // reload on error
          throw err;
        }
      },

      updateStatus: async (id, status) => {
        const app = get().applications.find((a) => a.id === id);
        if (!app) return;
        const today = new Date().toISOString().split('T')[0];
        const history = [...app.history, { status, date: today }];

        // Optimistic
        set((state) => ({
          applications: state.applications.map((a) =>
            a.id === id ? { ...a, status, history } : a
          ),
        }));
        try {
          await updateStatusDb(id, status, history);
        } catch (err) {
          await get().loadApplications();
          throw err;
        }
      },

      deleteApplication: async (id) => {
        const backup = get().applications.find((a) => a.id === id);

        // Optimistic
        set((state) => ({
          applications: state.applications.filter((a) => a.id !== id),
        }));
        try {
          await deleteApplicationDb(id);
        } catch (err) {
          // Restore on failure
          if (backup) {
            set((state) => ({
              applications: [backup, ...state.applications],
            }));
          }
          throw err;
        }
      },

      setAiConfig: (config) =>
        set((state) => ({
          aiConfig: { ...state.aiConfig, ...config },
        })),
    }),
    {
      name: 'job-flow-tracker-storage',
      storage: createJSONStorage(() => (typeof window !== 'undefined' ? localStorage : ({} as Storage))),
      // Only persist the AI config and a stale cache of apps locally
      partialize: (state) => ({
        aiConfig: state.aiConfig,
        applications: state.applications,
      }),
    }
  )
);
