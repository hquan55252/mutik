"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Song } from "@/types/song";
import { formatDuration } from "@/lib/format";
import { useLibraryStore } from "@/stores/library";
import { useMutationStore } from "@/stores/mutation";
import { toggleLikeSong } from "@/services/actions";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import { usePlayerStore } from "@/stores/player";

interface FullPlayerModalProps {
  song: Song | null;
  isOpen: boolean;
  onClose: () => void;
  source?: "forYou" | "following" | "search" | "library" | "direct";
}

export default function FullPlayerModal({ song, isOpen, onClose, source = "direct" }: FullPlayerModalProps) {
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [barHovered, setBarHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  const { playSong, toggleSong, seekTo, openFull } = useAudioPlayer();
  const liked = useLibraryStore((s) => song ? s.likedIds.includes(song.id) : false);
  const likePending = useMutationStore((s) => song ? s.isPending(`like:${song.id}`) : false);

  // Read from the global player — FullPlayerModal always reflects global state
  const globalSongId = usePlayerStore((s) => s.currentSong?.id);
  const globalIsPlaying = usePlayerStore((s) => s.isPlaying);
  const globalProgress = usePlayerStore((s) => s.progress);
  const globalMode = usePlayerStore((s) => s.mode);

  const isThisSong = globalSongId === song?.id;
  const isPlaying = isThisSong && globalIsPlaying;
  const progress = isThisSong ? globalProgress : 0;

  // When modal opens, transition to full mode if snippet is playing,
  // or start fresh if it's a different song
  const hasInitialized = useRef<string | null>(null);
  if (isOpen && song && hasInitialized.current !== song.id) {
    hasInitialized.current = song.id;
    if (isThisSong && globalMode === "preview") {
      // Currently playing snippet of this song — transition to full
      setTimeout(() => openFull(), 0);
    } else if (!isThisSong) {
      // Different song or nothing playing — load in full mode
      setTimeout(() => playSong(song, "full", source), 0);
    }
    // If already playing this song in full mode, do nothing
  }

  // Reset initialization tracking when modal closes
  if (!isOpen && hasInitialized.current) {
    hasInitialized.current = null;
  }

  const seekFromClientX = useCallback((clientX: number) => {
    const bar = barRef.current;
    if (!bar) return;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    seekTo(ratio * 100);
  }, [seekTo]);

  const handleBarMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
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
  }, [seekFromClientX]);

  const handleLike = () => {
    if (!song || likePending) return;
    toggleLikeSong(song.id);
  };

  const handleTogglePlay = () => {
    if (!song) return;
    if (isThisSong) {
      toggleSong();
    } else {
      playSong(song, "full", source);
    }
  };

  const handlePrev = () => {
    seekTo(0);
  };

  const handleNext = () => {
    seekTo(0);
    // TODO: implement queue-based next track
  };

  if (!song) return null;

  const duration = song.duration;
  const elapsed = Math.round((progress / 100) * duration);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 300, backdropFilter: "blur(8px)" }}
          />

          {/* Sheet */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 300 }}
            style={{
              position: "fixed",
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 301,
              borderRadius: "24px 24px 0 0",
              overflow: "hidden",
            }}
          >
            {/* Gradient background from song colors */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(170deg, ${song.gradientFrom} 0%, ${song.gradientVia} 35%, ${song.gradientFrom} 100%)`,
                opacity: 0.95,
              }}
            />
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "rgba(10, 7, 4, 0.6)",
              }}
            />

            <div style={{ position: "relative", zIndex: 1, maxWidth: 480, margin: "0 auto", padding: "0 24px 40px" }}>
              {/* Handle */}
              <div style={{ display: "flex", justifyContent: "center", paddingTop: 12, marginBottom: 4 }}>
                <div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(250,243,236,0.25)" }} />
              </div>

              {/* Header */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0 24px" }}>
                <button
                  onClick={onClose}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(250,243,236,0.7)", display: "flex" }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 24 }}>keyboard_arrow_down</span>
                </button>
                <div style={{ textAlign: "center" }}>
                  <p style={{ fontSize: 11, fontWeight: 600, color: "rgba(250,243,236,0.5)", letterSpacing: "0.1em", textTransform: "uppercase" }}>Đang phát</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <VolumeControl />
                  <button
                    style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(250,243,236,0.7)", display: "flex" }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 22, fontVariationSettings: "'FILL' 0" }}>more_horiz</span>
                  </button>
                </div>
              </div>

              {/* Album Art — large gradient disc */}
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 36 }}>
                <motion.div
                  animate={{ rotate: isPlaying ? 360 : 0 }}
                  transition={{ repeat: Infinity, duration: 8, ease: "linear", repeatType: "loop" }}
                  style={{
                    width: 240,
                    height: 240,
                    borderRadius: "50%",
                    background: `conic-gradient(
                      ${song.gradientTo}   0deg,
                      ${song.gradientVia}  90deg,
                      ${song.gradientFrom} 180deg,
                      ${song.gradientVia}  270deg,
                      ${song.gradientTo}   360deg
                    )`,
                    boxShadow: `0 0 80px rgba(0,0,0,0.8), 0 0 40px ${song.gradientTo}55`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    animation: isPlaying ? undefined : "none",
                  }}
                >
                  <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(10,7,4,0.95)", border: "2px solid rgba(201,147,90,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: "rgba(201,147,90,0.4)" }} />
                  </div>
                </motion.div>
              </div>

              {/* Song info + like */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 22, fontWeight: 700, color: "#FAF3EC", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {song.title}
                  </p>
                  <p style={{ fontSize: 14, color: "rgba(250,243,236,0.6)", marginTop: 4 }}>{song.artist}</p>
                  <p style={{ fontSize: 12, color: "rgba(201,147,90,0.7)", marginTop: 2 }}>{song.album}</p>
                </div>
                <button
                  onClick={handleLike}
                  style={{ background: "none", border: "none", cursor: likePending ? "default" : "pointer", padding: "4px 0 0 16px", flexShrink: 0, color: liked ? "#E8B48A" : "rgba(250,243,236,0.5)", transition: "color 0.2s" }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 28, fontVariationSettings: liked ? "'FILL' 1" : "'FILL' 0" }}>
                    favorite
                  </span>
                </button>
              </div>

              {/* Progress bar */}
              <div style={{ marginBottom: 10 }}>
                <div
                  ref={barRef}
                  onMouseEnter={() => setBarHovered(true)}
                  onMouseLeave={() => { if (!isDragging) setBarHovered(false); }}
                  onMouseDown={handleBarMouseDown}
                  style={{
                    height: 28,
                    display: "flex",
                    alignItems: "center",
                    cursor: isDragging ? "grabbing" : "grab",
                  }}
                >
                  <div style={{ position: "relative", width: "100%", height: barHovered || isDragging ? 5 : 3, background: "rgba(255,255,255,0.15)", borderRadius: 3, transition: "height 0.15s" }}>
                    <div style={{ position: "absolute", top: 0, left: 0, height: "100%", width: `${progress}%`, background: "#C9935A", borderRadius: 3, transition: isDragging ? "none" : "width 0.1s linear" }} />
                    <div style={{
                      position: "absolute",
                      top: "50%",
                      left: `${progress}%`,
                      transform: "translate(-50%, -50%)",
                      width: barHovered || isDragging ? 16 : 0,
                      height: barHovered || isDragging ? 16 : 0,
                      borderRadius: "50%",
                      background: "#FAF3EC",
                      boxShadow: "0 1px 8px rgba(0,0,0,0.5)",
                      transition: "width 0.15s, height 0.15s",
                      pointerEvents: "none",
                    }} />
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 11, color: "rgba(250,243,236,0.45)" }}>{formatDuration(elapsed)}</span>
                  <span style={{ fontSize: 11, color: "rgba(250,243,236,0.45)" }}>{formatDuration(duration)}</span>
                </div>
              </div>

              {/* Controls */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
                <button
                  onClick={() => setShuffle((p) => !p)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: shuffle ? "#C9935A" : "rgba(250,243,236,0.45)", transition: "color 0.2s", display: "flex" }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 24, fontVariationSettings: "'FILL' 0" }}>shuffle</span>
                </button>

                <button
                  onClick={handlePrev}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(250,243,236,0.8)", display: "flex" }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 36, fontVariationSettings: "'FILL' 1" }}>skip_previous</span>
                </button>

                <button
                  onClick={handleTogglePlay}
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: "50%",
                    border: "none",
                    background: "#C9935A",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 4px 20px rgba(201,147,90,0.5)",
                    transition: "transform 0.12s",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.06)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 36, color: "#100C08", fontVariationSettings: "'FILL' 1" }}>
                    {isPlaying ? "pause" : "play_arrow"}
                  </span>
                </button>

                <button
                  onClick={handleNext}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(250,243,236,0.8)", display: "flex" }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 36, fontVariationSettings: "'FILL' 1" }}>skip_next</span>
                </button>

                <button
                  onClick={() => setRepeat((p) => !p)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: repeat ? "#C9935A" : "rgba(250,243,236,0.45)", transition: "color 0.2s", display: "flex" }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 24, fontVariationSettings: "'FILL' 0" }}>repeat</span>
                </button>
              </div>

              {/* Snippet info chip */}
              <div style={{ marginTop: 28, display: "flex", justifyContent: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 9999, background: "rgba(201,147,90,0.12)", border: "1px solid rgba(201,147,90,0.2)" }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16, color: "#C9935A", fontVariationSettings: "'FILL' 1" }}>music_note</span>
                  <span style={{ fontSize: 12, color: "rgba(250,243,236,0.6)" }}>
                    {song.hasFullTrack ? "Đang phát full" : `Đoạn hay: ${formatDuration(song.snippetStart)} – ${formatDuration(song.snippetEnd)}`}
                  </span>
                  {!song.hasFullTrack && song.externalUrl && (
                    <>
                      <span style={{ fontSize: 12, color: "rgba(250,243,236,0.35)" }}>·</span>
                      <a href={song.externalUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: "#1DB954", fontWeight: 500, textDecoration: "none" }}>
                        Nghe full
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ── Volume Control ── */
function VolumeControl() {
  const [isHovered, setIsHovered] = useState(false);
  const volume = usePlayerStore((s) => s.volume);
  const { setVolume } = useAudioPlayer();

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={(e) => e.stopPropagation()}
      style={{
        display: "flex",
        alignItems: "center",
        pointerEvents: "auto",
        background: "rgba(16,12,8,0.55)",
        backdropFilter: "blur(8px)",
        borderRadius: 18,
        padding: "0 9px",
        height: 36,
        gap: 6,
        transition: "width 0.25s cubic-bezier(0.2, 0.8, 0.2, 1)",
        width: isHovered ? 120 : 36,
        overflow: "hidden",
      }}
    >
      <div 
        onClick={(e) => { e.stopPropagation(); setVolume(volume > 0 ? 0 : 1); }}
        style={{
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", flexShrink: 0, width: 18
        }}
      >
        <span
          className="material-symbols-outlined"
          style={{
            color: "rgba(250,243,236,0.9)",
            fontSize: 18,
            fontVariationSettings: "'FILL' 1",
          }}
        >
          {volume === 0 ? "volume_off" : volume < 0.5 ? "volume_down" : "volume_up"}
        </span>
      </div>

      <input
        type="range"
        min="0"
        max="1"
        step="0.01"
        value={volume}
        onChange={(e) => setVolume(parseFloat(e.target.value))}
        onClick={(e) => e.stopPropagation()}
        style={{
          flex: 1,
          accentColor: "#C9935A",
          cursor: "pointer",
          height: 4,
          opacity: isHovered ? 1 : 0,
          transition: "opacity 0.2s",
          margin: 0,
        }}
      />
    </div>
  );
}
