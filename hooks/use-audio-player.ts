"use client";

import { useCallback } from "react";
import { playbackController } from "@/services/playback-controller";
import type { Song } from "@/types/song";
import type { PlaybackMode, PlaybackSource } from "@/types/playback";
import { usePlayerStore } from "@/stores/player";

/**
 * Pure action hook — returns stable functions for controlling playback.
 *
 * This hook does NOT manage subscriptions. The controller→store bridge
 * is handled by <PlaybackBridge />, which is always mounted inside
 * ClientProviders. This means:
 *   - Components can call useAudioPlayer() freely without subscription races
 *   - Mounting/unmounting components (e.g. SwipeCard during swipe) is safe
 *   - There is exactly ONE subscription, managed by ONE component
 *
 * Components read state via usePlayerStore selectors.
 * Components write state via the actions returned here.
 */
export function useAudioPlayer() {
  const playSong = useCallback(
    (song: Song, mode: PlaybackMode = "preview", source: PlaybackSource = "forYou") => {
      playbackController.load(song, mode, source);
    },
    [],
  );

  const pauseSong = useCallback(() => {
    playbackController.pause();
  }, []);

  const resumeSong = useCallback(() => {
    playbackController.play();
  }, []);

  const toggleSong = useCallback(() => {
    playbackController.togglePlay();
  }, []);

  const seekTo = useCallback((percent: number) => {
    playbackController.seek(percent);
  }, []);

  const stopSong = useCallback(() => {
    playbackController.stop();
  }, []);

  const openFull = useCallback(() => {
    playbackController.transitionToFull();
  }, []);

  const setVolume = useCallback((volume: number) => {
    playbackController.setVolume(volume);
    usePlayerStore.getState()._setPlaybackState({ volume });
  }, []);

  return { playSong, pauseSong, resumeSong, toggleSong, seekTo, stopSong, openFull, setVolume };
}
