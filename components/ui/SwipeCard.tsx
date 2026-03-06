"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Song } from "@/data/mockSongs";
import TopNavBar from "./TopNavBar";
import ActionColumn from "./ActionColumn";
import MusicInfo from "./MusicInfo";
import { SpotifyIcon } from "@/components/icons";

interface SwipeCardProps {
  song: Song;
  isActive: boolean;
}

export default function SwipeCard({ song, isActive }: SwipeCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCardTap = () => {
    if (!isActive) return;
    tapTimer.current = setTimeout(() => {
      setIsPlaying((p) => !p);
    }, 100);
  };

  return (
    <div
      onClick={handleCardTap}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        borderRadius: 0,
        overflow: "hidden",
        cursor: "pointer",
        userSelect: "none",
      }}
    >
      {/* ── Album Art Background ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(170deg, ${song.gradientFrom} 0%, ${song.gradientVia} 45%, ${song.gradientTo} 100%)`,
        }}
      />

      {/* ── Noise texture overlay ── */}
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

      {/* ── Vignette ── */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: [
            "radial-gradient(ellipse at center, transparent 30%, rgba(16,12,8,0.5) 100%)",
            "linear-gradient(to top, rgba(16,12,8,0.85) 0%, transparent 40%)",
            "linear-gradient(to bottom, rgba(16,12,8,0.4) 0%, transparent 25%)",
          ].join(", "),
          pointerEvents: "none",
        }}
      />

      {/* ── Centered spinning disc ── */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          pointerEvents: "none",
        }}
      >
        <SpinningDisc
          song={song}
          isPlaying={isActive && isPlaying}
        />
      </div>

      {/* ── Play/Pause icon flash ── */}
      {isActive && (
        <PlayPauseFlash isPlaying={isPlaying} />
      )}

      {/* ── Top Nav ── */}
      <TopNavBar />

      {/* ── Music Info ── */}
      <MusicInfo song={song} isPlaying={isActive && isPlaying} />

      {/* ── Action Column ── */}
      <ActionColumn song={song} />

      {/* ── Spotify link ── */}
      <a
        href={`https://open.spotify.com/search/${encodeURIComponent(song.title + " " + song.artist)}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "absolute",
          bottom: 96,
          right: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: 36,
          height: 36,
          borderRadius: "50%",
          background: "rgba(16,12,8,0.6)",
          border: "1px solid var(--border-subtle)",
          color: "#1DB954",
          zIndex: 30,
          transition: "background 0.2s",
        }}
        aria-label="Open in Spotify"
      >
        <SpotifyIcon size={18} />
      </a>

      {/* ── Duration pill ── */}
      <div
        style={{
          position: "absolute",
          top: 56,
          right: 12,
          zIndex: 30,
          padding: "3px 10px",
          borderRadius: 20,
          background: "rgba(16,12,8,0.5)",
          border: "1px solid var(--border-subtle)",
          fontFamily: "var(--font-body)",
          fontSize: 11,
          color: "var(--text-secondary)",
        }}
      >
        {formatDuration(song.duration)}
      </div>
    </div>
  );
}

/* ─── Spinning vinyl disc ─────────────────────────────────── */
function SpinningDisc({ song, isPlaying }: { song: Song; isPlaying: boolean }) {
  const size = 200;
  return (
    <div
      className={`disc-spin ${!isPlaying ? "paused" : ""}`}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: `conic-gradient(
          ${song.gradientTo} 0deg,
          ${song.gradientVia} 60deg,
          ${song.gradientFrom} 120deg,
          ${song.gradientTo} 180deg,
          ${song.gradientVia} 240deg,
          ${song.gradientFrom} 300deg,
          ${song.gradientTo} 360deg
        )`,
        boxShadow: `0 0 60px rgba(0,0,0,0.8), 0 0 40px ${song.gradientTo}44`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: 0.85,
      }}
    >
      {/* Inner hole */}
      <div
        style={{
          width: size * 0.28,
          height: size * 0.28,
          borderRadius: "50%",
          background: "var(--bg-primary)",
          border: "2px solid rgba(201,147,90,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "var(--accent-secondary)",
            opacity: 0.7,
          }}
        />
      </div>
    </div>
  );
}

/* ─── Play/Pause flash indicator ─────────────────────────── */
function PlayPauseFlash({ isPlaying }: { isPlaying: boolean }) {
  return (
    <motion.div
      key={isPlaying ? "playing" : "paused"}
      initial={{ opacity: 0.8, scale: 0.6 }}
      animate={{ opacity: 0, scale: 1.4 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        zIndex: 40,
        width: 72,
        height: 72,
        borderRadius: "50%",
        background: "rgba(16,12,8,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      {isPlaying ? (
        /* Pause bars */
        <div style={{ display: "flex", gap: 5 }}>
          <div style={{ width: 4, height: 22, background: "var(--text-primary)", borderRadius: 2 }} />
          <div style={{ width: 4, height: 22, background: "var(--text-primary)", borderRadius: 2 }} />
        </div>
      ) : (
        /* Play triangle */
        <div
          style={{
            width: 0,
            height: 0,
            borderTop: "12px solid transparent",
            borderBottom: "12px solid transparent",
            borderLeft: "20px solid var(--text-primary)",
            marginLeft: 4,
          }}
        />
      )}
    </motion.div>
  );
}

function formatDuration(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}
