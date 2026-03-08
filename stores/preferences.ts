"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface UserPreferences {
  onboardingCompleted: boolean;
  selectedMoods: string[];
  selectedGenres: string[];
}

interface PreferencesStore {
  byUserId: Record<string, UserPreferences>;

  // Actions
  saveForUser: (userId: string, moods: string[], genres: string[]) => void;
  resetForUser: (userId: string) => void;
  
  // Helpers
  getForUser: (userId: string | undefined | null) => UserPreferences;
  hasCompletedForUser: (userId: string | undefined | null) => boolean;
}

const DEFAULT_PREFS: UserPreferences = {
  onboardingCompleted: false,
  selectedMoods: [],
  selectedGenres: [],
};

export const usePreferencesStore = create<PreferencesStore>()(
  persist(
    (set, get) => ({
      byUserId: {},

      saveForUser: (userId, moods, genres) =>
        set((state) => ({
          byUserId: {
            ...state.byUserId,
            [userId]: {
              onboardingCompleted: true,
              selectedMoods: moods,
              selectedGenres: genres,
              savedAt: new Date().toISOString(),
            },
          },
        })),

      resetForUser: (userId) =>
        set((state) => {
          const next = { ...state.byUserId };
          delete next[userId];
          return { byUserId: next };
        }),

      getForUser: (userId) => {
        if (!userId) return DEFAULT_PREFS;
        return get().byUserId[userId] || DEFAULT_PREFS;
      },

      hasCompletedForUser: (userId) => {
        if (!userId) return false;
        return get().byUserId[userId]?.onboardingCompleted ?? false;
      },
    }),
    {
      name: "mutik-preferences-scoped",
    },
  ),
);
