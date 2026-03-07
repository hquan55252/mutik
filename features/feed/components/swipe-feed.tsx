"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  PanInfo,
} from "framer-motion";
import { suggestedArtists } from "@/data/mockArtists";
import SwipeCard from "./swipe-card";
import { ChevronUpIcon } from "@/components/icons";
import { useSocialStore } from "@/stores/social";
import { useLibraryStore } from "@/stores/library";
import { usePreferencesStore } from "@/stores/preferences";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import { usePlayerStore } from "@/stores/player";
import { useAsync } from "@/hooks/use-async";
import { getForYouFeed, getFollowingFeed } from "@/services/api/feed.service";
import type { GetFeedRequest } from "@/types/contracts";
import type { Song } from "@/types/song";
import ErrorState from "@/components/ui/error-state";
import { formatLikes } from "@/lib/format";

const SWIPE_THRESHOLD = 60;
const BATCH_SIZE = 6;
const LOAD_MORE_THRESHOLD = 2;

interface SwipeFeedProps {
  feedType?: "forYou" | "following";
}

export default function SwipeFeed({ feedType = "forYou" }: SwipeFeedProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const dragY = useMotionValue(0);
  const opacity = useTransform(dragY, [-100, 0, 100], [0.6, 1, 0.6]);
  const containerRef = useRef<HTMLDivElement>(null);
  const { following } = useSocialStore();
  const { addRecent } = useLibraryStore();
  const { selectedMoods, selectedGenres, onboardingCompleted } = usePreferencesStore();
  const { playSong } = useAudioPlayer();
  const setFeedCardVisible = usePlayerStore((s) => s.setFeedCardVisible);

  useEffect(() => {
    setFeedCardVisible(true);
    return () => setFeedCardVisible(false);
  }, [setFeedCardVisible]);

  // --- Async feed loading via service layer ---
  const fetchFeed = useCallback(async (): Promise<Song[]> => {
    const req: GetFeedRequest = { feedType };
    // TODO (backend): Remove followingUsernames param — server reads from session
    const response = feedType === "following"
      ? await getFollowingFeed(req, [...following])
      : await getForYouFeed(req);
    return response.items.map((item) => item.song);
  }, [feedType, following]);

  const {
    data: allSongs,
    isLoading: isFeedLoading,
    isError: isFeedError,
    execute: executeFeed,
    retry: retryFeed,
  } = useAsync(fetchFeed, { immediate: true });

  // Re-fetch when feed parameters change
  const feedVersionRef = useRef(0);
  useEffect(() => {
    feedVersionRef.current++;
    if (feedVersionRef.current > 1) {
      setCurrentIndex(0);
      executeFeed();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchFeed]);

  const songList = allSongs ?? [];

  // Pagination: start with first batch, append more as user scrolls
  const [loadedCount, setLoadedCount] = useState(Math.min(BATCH_SIZE, 0));

  useEffect(() => {
    setLoadedCount(Math.min(BATCH_SIZE, songList.length));
    setCurrentIndex(0);
  }, [songList]);

  const songs = songList.slice(0, loadedCount);

  // Load next batch when near the end
  useEffect(() => {
    if (currentIndex >= loadedCount - LOAD_MORE_THRESHOLD && loadedCount < songList.length && !isLoadingMore) {
      setIsLoadingMore(true);
      const timer = setTimeout(() => {
        setLoadedCount((prev) => Math.min(prev + BATCH_SIZE, songList.length));
        setIsLoadingMore(false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, loadedCount, songList.length, isLoadingMore]);

  const total = songs.length;
  const safeIndex = Math.min(currentIndex, Math.max(0, total - 1));

  useEffect(() => {
    if (songs[safeIndex]) addRecent(songs[safeIndex].id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeIndex]);

  const song = songs[safeIndex];

  // Auto-play the active card's snippet when the user swipes
  const prevSongIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!song) return;
    if (prevSongIdRef.current === song.id) return;
    prevSongIdRef.current = song.id;
    const source = feedType === "following" ? "following" : "forYou";
    playSong(song, "preview", source);
  }, [song, feedType, playSong]);

  const goNext = () => {
    if (currentIndex < total - 1) {
      setDirection(1);
      setCurrentIndex((i) => i + 1);
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setDirection(-1);
      setCurrentIndex((i) => i - 1);
    }
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y < -SWIPE_THRESHOLD) goNext();
    else if (info.offset.y > SWIPE_THRESHOLD) goPrev();
    dragY.set(0);
  };

  // Throttled wheel handler — one song change per scroll gesture
  const wheelLock = useRef(false);
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      if (wheelLock.current) return;
      wheelLock.current = true;

      if (e.deltaY > 0) goNext();
      else if (e.deltaY < 0) goPrev();

      setTimeout(() => {
        wheelLock.current = false;
      }, 650);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentIndex]
  );

  const variants = {
    enter: (dir: number) => ({
      y: dir > 0 ? "100%" : "-100%",
      opacity: 0,
    }),
    center: {
      y: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      y: dir > 0 ? "-100%" : "100%",
      opacity: 0,
    }),
  };

  // --- Loading state ---
  if (isFeedLoading) {
    return <FeedLoadingSkeleton />;
  }

  // --- Error state ---
  if (isFeedError) {
    return (
      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-primary)" }}>
        <ErrorState variant="fetch" onRetry={retryFeed} />
      </div>
    );
  }

  // --- Empty / following empty ---
  if (!song || total === 0) {
    return <FollowingEmptyState />;
  }

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        touchAction: "none",
      }}
    >
      <AnimatePresence initial={false} custom={direction} mode="sync">
        <motion.div
          key={song.id}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{
            y: { type: "spring", stiffness: 380, damping: 36 },
            opacity: { duration: 0.25 },
          }}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={0.18}
          onDragEnd={handleDragEnd}
          style={{
            position: "absolute",
            inset: 0,
            y: dragY,
            opacity,
          }}
        >
          <SwipeCard song={song} isActive={true} />
        </motion.div>
      </AnimatePresence>

      {/* Progress dots */}
      <div
        style={{
          position: "absolute",
          left: 6,
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: 5,
          zIndex: 60,
          pointerEvents: "none",
        }}
      >
        {songs.map((_, i) => (
          <div
            key={i}
            style={{
              width: 3,
              height: i === currentIndex ? 20 : 6,
              borderRadius: 3,
              background:
                i === currentIndex
                  ? "var(--accent-primary)"
                  : "rgba(250,243,236,0.22)",
              transition: "height 0.3s ease, background 0.3s ease",
            }}
          />
        ))}
      </div>

      {/* Swipe hint */}
      {currentIndex === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: [0, 1, 0.4, 1, 0] }}
          transition={{ duration: 3.5, delay: 1.5, ease: "easeInOut" }}
          style={{
            position: "absolute",
            bottom: 280,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 5,
            zIndex: 60,
            pointerEvents: "none",
          }}
        >
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: 4, duration: 0.9, delay: 1.8 }}
          >
            <ChevronUpIcon size={20} strokeWidth={2} className="text-[var(--text-secondary)]" />
          </motion.div>
          <span
            style={{
              fontSize: 11,
              color: "var(--text-secondary)",
              letterSpacing: "0.06em",
              fontWeight: 500,
            }}
          >
            Vuốt lên
          </span>
        </motion.div>
      )}

      {/* Loading more indicator */}
      {isLoadingMore && (
        <div
          style={{
            position: "absolute",
            bottom: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 60,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 16px",
            borderRadius: 9999,
            background: "rgba(16,12,8,0.7)",
            backdropFilter: "blur(8px)",
          }}
        >
          <div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid rgba(201,147,90,0.3)", borderTopColor: "#C9935A", animation: "spin 0.8s linear infinite" }} />
          <span style={{ fontSize: 11, color: "rgba(250,243,236,0.6)", fontWeight: 500 }}>Đang tải thêm...</span>
        </div>
      )}

      {/* End of feed indicator */}
      {currentIndex === total - 1 && loadedCount >= songList.length && !isLoadingMore && total > 1 && (
        <div
          style={{
            position: "absolute",
            bottom: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 60,
            padding: "6px 16px",
            borderRadius: 9999,
            background: "rgba(16,12,8,0.5)",
          }}
        >
          <span style={{ fontSize: 11, color: "rgba(250,243,236,0.4)", fontWeight: 500 }}>Đã hết bài hát</span>
        </div>
      )}
    </div>
  );
}

/* ── Feed loading skeleton ── */
function FeedLoadingSkeleton() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        background: "linear-gradient(170deg, #2C1F14 0%, #1E1610 45%, #100C08 100%)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        padding: 24,
        overflow: "hidden",
      }}
    >
      {/* Disc placeholder */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -58%)",
          width: 220,
          height: 220,
          borderRadius: "50%",
          background: "rgba(201,147,90,0.06)",
          animation: "skeleton-shimmer 1.6s infinite",
          backgroundSize: "200% 100%",
        }}
      />
      {/* Bottom content placeholders */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 48 }}>
        <div style={{ height: 20, width: "55%", borderRadius: 8, background: "rgba(201,147,90,0.08)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%" }} />
        <div style={{ height: 14, width: "35%", borderRadius: 6, background: "rgba(201,147,90,0.06)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%" }} />
        <div style={{ height: 12, width: "70%", borderRadius: 6, background: "rgba(201,147,90,0.04)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%" }} />
      </div>
    </div>
  );
}

/* ── Following empty state ── */
function FollowingEmptyState() {
  const { isFollowing, toggleFollow } = useSocialStore();

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg-primary)" }}>
      <div style={{ textAlign: "center", padding: "24px 28px", maxWidth: 360 }}>
        <span className="material-symbols-outlined" style={{ fontSize: 56, color: "var(--accent-primary)", fontVariationSettings: "'FILL' 0", opacity: 0.6 }}>
          person_add
        </span>
        <p style={{ color: "var(--text-secondary)", fontSize: 16, fontWeight: 600, marginTop: 14 }}>
          Theo dõi nghệ sĩ yêu thích
        </p>
        <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 6, lineHeight: 1.5 }}>
          Bài hát từ nghệ sĩ bạn theo dõi sẽ hiện ở đây
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 24 }}>
          {suggestedArtists.map((artist) => {
            const followed = isFollowing(artist.username);
            return (
              <div key={artist.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", borderRadius: 14, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)" }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: `linear-gradient(135deg, ${artist.gradientFrom}, ${artist.gradientTo})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#FAF3EC", flexShrink: 0 }}>
                  {artist.avatar}
                </div>
                <div style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
                  <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {artist.name}
                    {artist.verified && (
                      <span className="material-symbols-outlined" style={{ fontSize: 12, color: "#1DB954", marginLeft: 3, verticalAlign: "middle", fontVariationSettings: "'FILL' 1" }}>verified</span>
                    )}
                  </p>
                  <p style={{ fontSize: 11, color: "var(--text-muted)" }}>{formatLikes(artist.followers)} followers</p>
                </div>
                <button
                  onClick={() => toggleFollow(artist.username)}
                  style={{
                    padding: "6px 16px",
                    borderRadius: 9999,
                    border: "none",
                    background: followed ? "var(--bg-card)" : "#C9935A",
                    color: followed ? "var(--text-muted)" : "#100C08",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    transition: "all 0.15s",
                    flexShrink: 0,
                  }}
                >
                  {followed ? "Đã theo dõi" : "Theo dõi"}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
