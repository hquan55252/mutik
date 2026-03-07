"use client";

import { useEffect } from "react";
import { playbackController } from "@/services/playback-controller";
import { usePlayerStore } from "@/stores/player";
import type { Song } from "@/types/song";
import type { PlaybackMode, PlaybackSource, PlaybackStatus, PlaybackProgress } from "@/types/playback";

/**
 * PlaybackBridge — the single subscription between PlaybackController and Zustand.
 *
 * Mounted once inside ClientProviders. Never unmounts.
 * All controller events flow through here into the store.
 *
 * This solves the previous issue where multiple useAudioPlayer() instances
 * competed for the single subscriber slot and unmounting components
 * (e.g. SwipeCard during AnimatePresence) killed the subscription.
 */
export default function PlaybackBridge() {
  useEffect(() => {
    const { _setSong, _setPlaybackState } = usePlayerStore.getState();

    playbackController.subscribe(
      (progress: PlaybackProgress) => {
        _setPlaybackState({
          progress: progress.percent,
          currentTimeMs: progress.currentTimeMs,
          durationMs: progress.durationMs,
        });
      },
      (status: PlaybackStatus) => {
        _setPlaybackState({
          isPlaying: status === "playing",
          status,
        });
      },
      (song: Song | null, mode: PlaybackMode, source: PlaybackSource) => {
        _setSong(song, mode, source);
      },
    );

    return () => {
      playbackController.unsubscribe();
    };
  }, []);

  return null;
}
