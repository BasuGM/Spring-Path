import { create } from "zustand";
import { initial, schema, State } from "./model";
const key = "springpath:v1";
export const useApp = create<{
  s: State;
  ready: boolean;
  error: string;
  locked: boolean;
  save: (patch: Partial<State>, replace?: boolean) => void;
}>((set, get) => ({
  s: initial,
  ready: false,
  error: "",
  locked: false,
  save(patch, replace = false) {
    const s = { ...get().s, ...patch };
    if (get().locked && !replace) return set({ s });
    try {
      localStorage.setItem(key, JSON.stringify(s));
      set({ s, error: "", locked: false });
    } catch {
      set({
        s,
        error: "Changes are in memory only. Export a backup before leaving.",
      });
    }
  },
}));
export function restore() {
  try {
    const raw = localStorage.getItem(key);
    useApp.setState({
      ready: true,
      s: raw === null ? initial : schema.parse(JSON.parse(raw)),
    });
  } catch {
    useApp.setState({
      ready: true,
      locked: true,
      error:
        "Saved data unavailable or invalid. Changes are temporary. Export before leaving or restore a valid backup.",
    });
  }
}
