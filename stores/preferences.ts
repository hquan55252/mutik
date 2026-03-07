"use client";

import { create } from "zustand";

interface PreferencesStore {
  onboardingCompleted: boolean;
  selectedMoods: string[];
  selectedGenres: string[];

  setPreferences: (moods: string[], genres: string[]) => void;
  reset: () => void;
}

export const usePreferencesStore = create<PreferencesStore>((set) => ({
  onboardingCompleted: false,
  selectedMoods: [],
  selectedGenres: [],

  setPreferences: (moods, genres) =>
    set({ selectedMoods: moods, selectedGenres: genres, onboardingCompleted: true }),

  reset: () =>
    set({ onboardingCompleted: false, selectedMoods: [], selectedGenres: [] }),
}));
