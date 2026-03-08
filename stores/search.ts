"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

const MAX_RECENT = 8;

interface SearchStore {
  recentQueries: string[];
  addRecent: (q: string) => void;
  removeRecent: (q: string) => void;
  clearRecent: () => void;
}

export const useSearchStore = create<SearchStore>()(
  persist(
    (set) => ({
      recentQueries: [],

      addRecent: (q) =>
        set((s) => ({
          recentQueries: [q, ...s.recentQueries.filter((r) => r !== q)].slice(0, MAX_RECENT),
        })),

      removeRecent: (q) =>
        set((s) => ({ recentQueries: s.recentQueries.filter((r) => r !== q) })),

      clearRecent: () => set({ recentQueries: [] }),
    }),
    {
      name: "mutik-recent-searches",
    },
  ),
);
