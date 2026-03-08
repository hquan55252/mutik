"use client";

import { create } from "zustand";
import type { Song } from "@/types/song";
import type { PlaybackStatus, PlaybackMode, PlaybackSource } from "@/types/playback";

/**
 * Player Store — reactive state that components subscribe to.
 *
 * This store is the ONLY place components read playback state from.
 * It is written to by the useAudioPlayer hook (which bridges the
 * PlaybackController). Components should NEVER call store actions
 * directly for playback control — use useAudioPlayer() instead.
 *
 * Reading: usePlayerStore(s => s.isPlaying), etc.
 * Writing: useAudioPlayer().playSong(song), etc.
 */

interface PlayerStore {
  currentSong: Song | null;
  isPlaying: boolean;
  progress: number;         // 0–100
  volume: number;           // 0–1
  status: PlaybackStatus;
  mode: PlaybackMode;
  source: PlaybackSource;
  durationMs: number;
  currentTimeMs: number;

  // When true, the active feed card already shows this song's playback UI,
  // so MiniPlayer should hide to avoid visual duplication.
  feedCardVisible: boolean;
  setFeedCardVisible: (v: boolean) => void;

  // Search UX: hide MiniPlayer when search input is focused
  isSearchFocused: boolean;
  setIsSearchFocused: (v: boolean) => void;

  // Bridge — ONLY called by PlaybackBridge, not by components
  _setSong: (song: Song | null, mode: PlaybackMode, source: PlaybackSource) => void;
  _setPlaybackState: (partial: Partial<Pick<PlayerStore, "isPlaying" | "progress" | "status" | "durationMs" | "currentTimeMs" | "volume">>) => void;
}

export const usePlayerStore = create<PlayerStore>((set) => ({
  currentSong: null,
  isPlaying: false,
  progress: 0,
  volume: 1, // default volume
  status: "idle",
  mode: "preview",
  source: "forYou",
  durationMs: 0,
  currentTimeMs: 0,
  feedCardVisible: false,
  isSearchFocused: false,

  setFeedCardVisible: (v) => set({ feedCardVisible: v }),
  setIsSearchFocused: (v) => set({ isSearchFocused: v }),

  _setSong: (song, mode, source) =>
    set({ currentSong: song, mode, source, progress: 0, currentTimeMs: 0 }),

  _setPlaybackState: (partial) => set(partial),
}));
