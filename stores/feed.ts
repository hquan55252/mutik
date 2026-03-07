"use client";

import { create } from "zustand";

type FeedType = "forYou" | "following";

interface FeedStore {
  feedType: FeedType;
  setFeedType: (type: FeedType) => void;
}

export const useFeedStore = create<FeedStore>((set) => ({
  feedType: "forYou",
  setFeedType: (type) => set({ feedType: type }),
}));
