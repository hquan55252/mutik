"use client";

import { create } from "zustand";

/**
 * Mutation Store — tracks in-flight async mutations per entity+action.
 *
 * Prevents duplicate concurrent mutations on the same entity and exposes
 * pending state so UI components can disable buttons or show spinners.
 *
 * Keys follow the convention "action:entityId":
 *   - "like:song-123"
 *   - "save:song-456"
 *   - "follow:@username"
 *
 * Usage from action orchestration (services/actions.ts):
 *   const { _start, _end } = useMutationStore.getState();
 *   if (!_start(key)) return; // already in-flight → skip
 *   try { ... } finally { _end(key); }
 *
 * Usage from UI components:
 *   const pending = useMutationStore(s => s.isPending(`like:${songId}`));
 */

interface MutationStore {
  pending: Set<string>;
  isPending: (key: string) => boolean;

  /** Attempt to start a mutation. Returns false if already in-flight (dedup). */
  _start: (key: string) => boolean;
  /** Mark a mutation as finished. Always call in a finally block. */
  _end: (key: string) => void;
}

export const useMutationStore = create<MutationStore>((set, get) => ({
  pending: new Set(),

  isPending: (key) => get().pending.has(key),

  _start: (key) => {
    if (get().pending.has(key)) return false;
    set((s) => {
      const next = new Set(s.pending);
      next.add(key);
      return { pending: next };
    });
    return true;
  },

  _end: (key) =>
    set((s) => {
      const next = new Set(s.pending);
      next.delete(key);
      return { pending: next };
    }),
}));
