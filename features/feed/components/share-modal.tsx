"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Song } from "@/types/song";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  song: Song;
}

const SHARE_OPTIONS = [
  { id: "copy", icon: "content_copy", label: "Sao chép liên kết" },
  { id: "message", icon: "chat", label: "Tin nhắn" },
  { id: "facebook", icon: "share", label: "Facebook" },
  { id: "twitter", icon: "tag", label: "X (Twitter)" },
  { id: "instagram", icon: "photo_camera", label: "Instagram" },
  { id: "more", icon: "more_horiz", label: "Thêm" },
] as const;

export default function ShareModal({ isOpen, onClose, song }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = (id: string) => {
    if (id === "copy") {
      const url = `https://mutik.app/song/${song.id}`;
      navigator.clipboard?.writeText(url).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
      return;
    }
    console.log(`Share "${song.title}" via ${id}`);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200 }}
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            style={{
              position: "fixed",
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 201,
              borderRadius: "20px 20px 0 0",
              background: "#1E1610",
              padding: "12px 20px",
              paddingBottom: "calc(20px + env(safe-area-inset-bottom, 0px))",
            }}
          >
            <div style={{ width: 36, height: 4, borderRadius: 2, background: "rgba(250,243,236,0.2)", margin: "0 auto 18px" }} />

            {/* Song preview */}
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24, padding: "0 4px" }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: `linear-gradient(135deg, ${song.gradientFrom}, ${song.gradientTo})`,
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 15, fontWeight: 600, color: "#FAF3EC", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {song.title}
                </p>
                <p style={{ fontSize: 13, color: "#A08060", marginTop: 2 }}>{song.artist}</p>
              </div>
            </div>

            {/* Share grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {SHARE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleShare(opt.id)}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 8,
                    padding: "16px 8px",
                    borderRadius: 14,
                    border: "none",
                    background: "#2C1F14",
                    cursor: "pointer",
                    transition: "background 0.15s",
                    fontFamily: "inherit",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#3A2A1C"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "#2C1F14"; }}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{
                      fontSize: 24,
                      color: opt.id === "copy" && copied ? "#4ADE80" : "#C9935A",
                      fontVariationSettings: "'FILL' 0",
                    }}
                  >
                    {opt.id === "copy" && copied ? "check_circle" : opt.icon}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 500, color: "#FAF3EC" }}>
                    {opt.id === "copy" && copied ? "Đã sao chép!" : opt.label}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
