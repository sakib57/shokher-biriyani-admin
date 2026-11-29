import { SiteSettings } from "@/lib/types";
import { create } from "zustand";

interface SettingsState {
  settings: SiteSettings | null;
  loaded: boolean;
  loading: boolean;
  fetchSettings: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: null,
  loaded: false,
  loading: false,
  fetchSettings: async () => {
    if (get().loading) return;
    set({ loading: true });
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/settings/site`,
      );
      const json = await res.json();
      set({ settings: json.data, loaded: true });
    } catch {
      /* keep last */
    } finally {
      set({ loading: false });
    }
  },
}));
