"use client";

import { useState } from "react";
import { MusicNoteIcon } from "@/components/icons";
import type { Song } from "@/types/song";
import FullPlayerModal from "./full-player-modal";

interface MusicInfoProps {
  song: Song;
  isPlaying: boolean;
}

export default function MusicInfo({ song, isPlaying }: MusicInfoProps) {
  const [fullPlayerOpen, setFullPlayerOpen] = useState(false);
  const marqueeText = `${song.title} — ${song.artist}   ·   `;

  return (
    <>
      <div
        style={{
          position: "absolute",
          bottom: 88,
          left: 14,
          right: 76,
          zIndex: 20,
          display: "flex",
          flexDirection: "column",
          gap: 7,
        }}
      >
        {/* Username */}
        <span
          style={{
            fontWeight: 700,
            fontSize: 14,
            color: "#FAF3EC",
            letterSpacing: "0.01em",
          }}
        >
          {song.username}
        </span>

        {/* Caption */}
        <p
          style={{
            fontWeight: 400,
            fontSize: 13,
            color: "rgba(250,243,236,0.9)",
            lineHeight: 1.45,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {song.caption}
        </p>

        {/* Genre pill + "Nghe full" button */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              display: "inline-block",
              padding: "3px 10px",
              borderRadius: 20,
              background: "rgba(201,147,90,0.18)",
              border: "1px solid rgba(201,147,90,0.35)",
              fontSize: 10,
              fontWeight: 600,
              color: "#D5A062",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            {song.genre}
          </span>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setFullPlayerOpen(true);
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              padding: "3px 10px",
              borderRadius: 20,
              background: "rgba(29,185,84,0.12)",
              border: "1px solid rgba(29,185,84,0.3)",
              fontSize: 10,
              fontWeight: 600,
              color: "#1DB954",
              letterSpacing: "0.04em",
              cursor: "pointer",
              fontFamily: "inherit",
              transition: "background 0.15s",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(29,185,84,0.22)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(29,185,84,0.12)"; }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 11, fontVariationSettings: "'FILL' 1" }}>
              play_circle
            </span>
            Nghe full
          </button>
        </div>

        {/* Marquee — always scrolling */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            marginTop: 2,
            overflow: "hidden",
          }}
        >
          <MusicNoteIcon
            size={13}
            strokeWidth={2}
            style={{ flexShrink: 0, color: "var(--accent-primary)" }}
          />
          <div style={{ overflow: "hidden", flex: 1 }}>
            <div
              className="marquee-track"
              style={{ animationDuration: isPlaying ? "12s" : "22s" }}
            >
              <span style={{ fontWeight: 400, fontSize: 12, color: "var(--accent-secondary)", whiteSpace: "nowrap", paddingRight: "3rem" }}>
                {marqueeText}
              </span>
              <span style={{ fontWeight: 400, fontSize: 12, color: "var(--accent-secondary)", whiteSpace: "nowrap", paddingRight: "3rem" }}>
                {marqueeText}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* FullPlayerModal — opens in full mode, transitioning from snippet */}
      <FullPlayerModal
        song={song}
        isOpen={fullPlayerOpen}
        onClose={() => setFullPlayerOpen(false)}
        source="forYou"
      />
    </>
  );
}
