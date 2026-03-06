"use client";

import { MusicNoteIcon } from "@/components/icons";
import { Song } from "@/data/mockSongs";

interface MusicInfoProps {
  song: Song;
  isPlaying: boolean;
}

export default function MusicInfo({ song, isPlaying }: MusicInfoProps) {
  const marqueeText = `${song.title} — ${song.artist}  ·  `;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 96,
        left: 12,
        right: 68,
        zIndex: 20,
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      {/* Username */}
      <span
        style={{
          fontFamily: "var(--font-body)",
          fontWeight: 600,
          fontSize: 14,
          color: "var(--text-primary)",
          letterSpacing: "0.01em",
        }}
      >
        {song.username}
      </span>

      {/* Caption */}
      <p
        style={{
          fontFamily: "var(--font-body)",
          fontWeight: 400,
          fontSize: 13,
          color: "var(--text-primary)",
          lineHeight: 1.4,
          opacity: 0.9,
          maxWidth: "85%",
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {song.caption}
      </p>

      {/* Genre badge */}
      <span
        style={{
          display: "inline-block",
          width: "fit-content",
          padding: "2px 10px",
          borderRadius: 20,
          background: "var(--accent-muted)",
          border: "1px solid var(--border-subtle)",
          fontFamily: "var(--font-body)",
          fontSize: 11,
          fontWeight: 500,
          color: "var(--accent-secondary)",
          letterSpacing: "0.04em",
          textTransform: "uppercase",
        }}
      >
        {song.genre}
      </span>

      {/* Scrolling music ticker */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginTop: 4,
          overflow: "hidden",
        }}
      >
        <MusicNoteIcon size={14} strokeWidth={2} style={{ color: "var(--accent-primary)", flexShrink: 0 }} className="text-[var(--accent-primary)]" />
        <div style={{ overflow: "hidden", flex: 1 }}>
          <div
            className="marquee-track"
            style={{
              animationPlayState: isPlaying ? "running" : "paused",
              gap: 0,
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 400,
                fontSize: 13,
                color: "var(--accent-secondary)",
                whiteSpace: "nowrap",
                paddingRight: "3rem",
              }}
            >
              {marqueeText}
            </span>
            <span
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 400,
                fontSize: 13,
                color: "var(--accent-secondary)",
                whiteSpace: "nowrap",
                paddingRight: "3rem",
              }}
            >
              {marqueeText}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
