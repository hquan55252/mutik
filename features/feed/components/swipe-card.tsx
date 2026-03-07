"use client";

import { useState, useRef, useCallback, type MouseEvent as RMouseEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Song } from "@/types/song";
import TopNavBar from "@/components/layout/top-nav-bar";
import ActionColumn from "./action-column";
import MusicInfo from "./music-info";
import { formatDuration } from "@/lib/format";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import { usePlayerStore } from "@/stores/player";

interface SwipeCardProps {
  song: Song;
  isActive: boolean;
}

export default function SwipeCard({ song, isActive }: SwipeCardProps) {
  const [hovered, setHovered] = useState(false);
  const [barHovered, setBarHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const { playSong, toggleSong, seekTo } = useAudioPlayer();

  // Read global state — this card only shows state when it's the active card
  const globalSongId = usePlayerStore((s) => s.currentSong?.id);
  const globalIsPlaying = usePlayerStore((s) => s.isPlaying);
  const globalProgress = usePlayerStore((s) => s.progress);

  // This card "owns" playback when the global player is playing this song
  const isThisSong = globalSongId === song.id;
  const isPlaying = isActive && isThisSong && globalIsPlaying;
  const progress = isThisSong ? globalProgress : 0;

  const togglePlay = useCallback(() => {
    if (!isActive) return;
    if (isThisSong) {
      toggleSong();
    } else {
      playSong(song, "preview", "forYou");
    }
  }, [isActive, isThisSong, toggleSong, playSong, song]);

  // Compute progress (0–100) from a clientX inside the bar element
  const seekFromClientX = useCallback((clientX: number) => {
    const bar = barRef.current;
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    seekTo(ratio * 100);
  }, [seekTo]);

  // Start dragging the progress thumb
  const handleBarMouseDown = useCallback(
    (e: RMouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (tapTimer.current) clearTimeout(tapTimer.current);

      // If song isn't playing yet, start it
      if (!isThisSong) {
        playSong(song, "preview", "forYou");
      }

      setIsDragging(true);
      seekFromClientX(e.clientX);

      const onMove = (ev: globalThis.MouseEvent) => seekFromClientX(ev.clientX);
      const onUp = () => {
        setIsDragging(false);
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
      };
      document.addEventListener("mousemove", onMove);
      document.addEventListener("mouseup", onUp);
    },
    [seekFromClientX, isThisSong, playSong, song]
  );

  const handleCardTap = () => {
    tapTimer.current = setTimeout(togglePlay, 80);
  };

  const handleCardPointerDown = () => {
    if (tapTimer.current) clearTimeout(tapTimer.current);
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handleCardTap}
      onPointerDown={handleCardPointerDown}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        cursor: "pointer",
        userSelect: "none",
      }}
    >
      {/* Album art gradient */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(170deg, ${song.gradientFrom} 0%, ${song.gradientVia} 45%, ${song.gradientTo} 100%)`,
        }}
      />

      {/* Film-grain noise */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E\")",
          backgroundSize: "200px 200px",
          opacity: 0.4,
          pointerEvents: "none",
        }}
      />

      {/* Vignette — heavy at bottom for readability */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: [
            "radial-gradient(ellipse at center, transparent 25%, rgba(16,12,8,0.45) 100%)",
            "linear-gradient(to top, rgba(16,12,8,0.92) 0%, rgba(16,12,8,0.25) 38%, transparent 55%)",
            "linear-gradient(to bottom, rgba(16,12,8,0.55) 0%, transparent 22%)",
          ].join(", "),
          pointerEvents: "none",
        }}
      />

      {/* Spinning vinyl disc */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -58%)",
          pointerEvents: "none",
        }}
      >
        <SpinningDisc song={song} isPlaying={isPlaying} />
      </div>

      {/* Flash feedback on play/pause */}
      {isActive && isThisSong && <PlayPauseFlash isPlaying={isPlaying} />}

      {/* Mobile top tabs */}
      <TopNavBar />

      {/* Duration pill */}
      <div
        style={{
          position: "absolute",
          top: 14,
          right: 14,
          zIndex: 30,
          padding: "3px 10px",
          borderRadius: 20,
          background: "rgba(16,12,8,0.55)",
          border: "1px solid rgba(250,243,236,0.12)",
          fontSize: 11,
          fontWeight: 500,
          color: "rgba(250,243,236,0.75)",
          transition: "opacity 0.2s",
          opacity: hovered ? 0 : 1,
        }}
      >
        {formatDuration(song.duration)}
      </div>

      {/* Music info + action column */}
      <MusicInfo song={song} isPlaying={isPlaying} />
      <ActionColumn song={song} />

      {/* ── Hover overlay ─────────────────────────────────────── */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 40,
              pointerEvents: "none",
            }}
          >
            {/* Subtle dark tint */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(10,7,4,0.22)",
              }}
            />

            {/* Options button — top right */}
            <button
              onClick={(e) => { e.stopPropagation(); }}
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                width: 36,
                height: 36,
                borderRadius: "50%",
                border: "none",
                background: "rgba(16,12,8,0.55)",
                backdropFilter: "blur(8px)",
                color: "rgba(250,243,236,0.9)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                pointerEvents: "auto",
                zIndex: 41,
              }}
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 4,
                    height: 4,
                    borderRadius: "50%",
                    background: "rgba(250,243,236,0.9)",
                  }}
                />
              ))}
            </button>

            {/* Center play / pause button */}
            <button
              onClick={(e) => { e.stopPropagation(); togglePlay(); }}
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                width: 68,
                height: 68,
                borderRadius: "50%",
                border: "none",
                background: "rgba(250,243,236,0.15)",
                backdropFilter: "blur(12px)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "auto",
                zIndex: 41,
                boxShadow: "0 0 0 1px rgba(250,243,236,0.2), 0 4px 24px rgba(0,0,0,0.4)",
                transition: "background 0.15s, transform 0.12s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(250,243,236,0.22)";
                e.currentTarget.style.transform = "translate(-50%, -50%) scale(1.06)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(250,243,236,0.15)";
                e.currentTarget.style.transform = "translate(-50%, -50%) scale(1)";
              }}
            >
              {isPlaying ? (
                <div style={{ display: "flex", gap: 6 }}>
                  <div style={{ width: 4, height: 24, background: "#FAF3EC", borderRadius: 2 }} />
                  <div style={{ width: 4, height: 24, background: "#FAF3EC", borderRadius: 2 }} />
                </div>
              ) : (
                <div
                  style={{
                    width: 0,
                    height: 0,
                    borderTop: "12px solid transparent",
                    borderBottom: "12px solid transparent",
                    borderLeft: "22px solid #FAF3EC",
                    marginLeft: 5,
                  }}
                />
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Interactive progress bar with hover thumb ── */}
      <div
        ref={barRef}
        onMouseEnter={() => setBarHovered(true)}
        onMouseLeave={() => { if (!isDragging) setBarHovered(false); }}
        onMouseDown={handleBarMouseDown}
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 24,
          zIndex: 55,
          cursor: isDragging ? "grabbing" : barHovered ? "grab" : "default",
          display: "flex",
          alignItems: "flex-end",
        }}
      >
        {/* Visual track */}
        <div
          style={{
            position: "relative",
            width: "100%",
            height: barHovered || isDragging ? 4 : 3,
            background: "rgba(255,255,255,0.15)",
            transition: "height 0.15s ease",
          }}
        >
          {/* Fill */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              height: "100%",
              width: `${progress}%`,
              background: "rgba(255,255,255,0.92)",
              borderRadius: "0 1px 1px 0",
              transition: isDragging ? "none" : "width 0.1s linear",
            }}
          />

          {/* Thumb — appears on hover or while dragging */}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: `${progress}%`,
              transform: "translate(-50%, -50%)",
              width: barHovered || isDragging ? 14 : 0,
              height: barHovered || isDragging ? 14 : 0,
              borderRadius: "50%",
              background: "#ffffff",
              boxShadow: "0 1px 6px rgba(0,0,0,0.55)",
              transition: "width 0.18s ease, height 0.18s ease",
              pointerEvents: "none",
            }}
          />
        </div>
      </div>
    </div>
  );
}

/* ── Spinning vinyl disc ── */
function SpinningDisc({ song, isPlaying }: { song: Song; isPlaying: boolean }) {
  const size = 220;
  return (
    <div
      className={`disc-spin ${!isPlaying ? "paused" : ""}`}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `conic-gradient(
          ${song.gradientTo}   0deg,
          ${song.gradientVia}  60deg,
          ${song.gradientFrom} 120deg,
          ${song.gradientTo}   180deg,
          ${song.gradientVia}  240deg,
          ${song.gradientFrom} 300deg,
          ${song.gradientTo}   360deg
        )`,
        boxShadow: `0 0 80px rgba(0,0,0,0.9), 0 0 50px ${song.gradientTo}55`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: 0.9,
      }}
    >
      <div
        style={{
          width: size * 0.26,
          height: size * 0.26,
          borderRadius: "50%",
          background: "rgba(10,7,4,0.96)",
          border: "2px solid rgba(201,147,90,0.22)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: "var(--accent-secondary)",
            opacity: 0.55,
          }}
        />
      </div>
    </div>
  );
}

/* ── Play/Pause tap flash ── */
function PlayPauseFlash({ isPlaying }: { isPlaying: boolean }) {
  return (
    <motion.div
      key={isPlaying ? "playing" : "paused"}
      initial={{ opacity: 0.85, scale: 0.5 }}
      animate={{ opacity: 0, scale: 1.55 }}
      transition={{ duration: 0.48, ease: "easeOut" }}
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 42,
        width: 72,
        height: 72,
        borderRadius: "50%",
        background: "rgba(16,12,8,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      {isPlaying ? (
        <div style={{ display: "flex", gap: 5 }}>
          <div style={{ width: 4, height: 22, background: "#FAF3EC", borderRadius: 2 }} />
          <div style={{ width: 4, height: 22, background: "#FAF3EC", borderRadius: 2 }} />
        </div>
      ) : (
        <div
          style={{
            width: 0,
            height: 0,
            borderTop: "11px solid transparent",
            borderBottom: "11px solid transparent",
            borderLeft: "18px solid #FAF3EC",
            marginLeft: 4,
          }}
        />
      )}
    </motion.div>
  );
}
