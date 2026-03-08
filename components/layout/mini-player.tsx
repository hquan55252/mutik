"use client";

import { motion, AnimatePresence } from "framer-motion";
import { usePlayerStore } from "@/stores/player";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import { formatDuration } from "@/lib/format";

/**
 * MiniPlayer — persistent mini bar at the bottom of the screen.
 *
 * Hides when the feed card is visible and already showing the playing song's
 * UI (feedCardVisible flag), or when in full-player mode to avoid stacking.
 */
export default function MiniPlayer() {
  const { toggleSong } = useAudioPlayer();

  const currentSong = usePlayerStore((s) => s.currentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const progress = usePlayerStore((s) => s.progress);
  const mode = usePlayerStore((s) => s.mode);
  const feedCardVisible = usePlayerStore((s) => s.feedCardVisible);
  const isSearchFocused = usePlayerStore((s) => s.isSearchFocused);
  const source = usePlayerStore((s) => s.source);

  // Hide when: no song, feed card is showing preview, or search input is focused
  const hiddenByFeed = feedCardVisible && (source === "forYou" || source === "following") && mode === "preview";
  if (!currentSong || hiddenByFeed || isSearchFocused) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 80, opacity: 0 }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        style={{
          position: "fixed",
          bottom: 64,
          left: "50%",
          transform: "translateX(-50%)",
          width: "calc(100% - 24px)",
          maxWidth: 420,
          zIndex: 90,
          borderRadius: 16,
          background: "#1E1610",
          border: "1px solid rgba(201,147,90,0.15)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.6)",
          overflow: "hidden",
        }}
        className="md:left-auto md:right-6 md:bottom-6 md:translate-x-0"
      >
        {/* Progress bar */}
        <div style={{ height: 2, background: "rgba(255,255,255,0.08)" }}>
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background: "#C9935A",
              transition: "width 0.1s linear",
            }}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 14px",
          }}
        >
          {/* Mini disc */}
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              background: `linear-gradient(135deg, ${currentSong.gradientFrom}, ${currentSong.gradientTo})`,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              animation: isPlaying ? "spin-disc 4s linear infinite" : "none",
            }}
          >
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: "#1E1610",
                border: "1px solid rgba(201,147,90,0.3)",
              }}
            />
          </div>

          {/* Song info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <p
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#FAF3EC",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {currentSong.title}
            </p>
            <p
              style={{
                fontSize: 11,
                color: "#A08060",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                marginTop: 1,
              }}
            >
              {currentSong.artist}
              {mode === "full" && (
                <span style={{ color: "#C9935A", marginLeft: 6, fontSize: 9, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  FULL
                </span>
              )}
            </p>
          </div>

          {/* Duration */}
          <span style={{ fontSize: 11, color: "#8D623F", flexShrink: 0 }}>
            {formatDuration(Math.round((progress / 100) * currentSong.duration))}
          </span>

          {/* Play/pause */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleSong();
            }}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              border: "none",
              background: "#C9935A",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{
                fontSize: 22,
                color: "#100C08",
                fontVariationSettings: "'FILL' 1",
              }}
            >
              {isPlaying ? "pause" : "play_arrow"}
            </span>
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
