"use client";

import { useState, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  PanInfo,
} from "framer-motion";
import { mockSongs } from "@/data/mockSongs";
import SwipeCard from "@/components/ui/SwipeCard";
import { ChevronUpIcon } from "@/components/icons";

const SWIPE_THRESHOLD = 60; // px to trigger next/prev

export default function SwipeFeed() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1); // 1 = swipe up (next), -1 = swipe down (prev)
  const dragY = useMotionValue(0);
  const opacity = useTransform(dragY, [-100, 0, 100], [0.6, 1, 0.6]);
  const containerRef = useRef<HTMLDivElement>(null);

  const total = mockSongs.length;
  const song = mockSongs[currentIndex];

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

  return (
    <div
      ref={containerRef}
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

      {/* ── Progress dots ── */}
      <div
        style={{
          position: "absolute",
          right: 6,
          top: "50%",
          transform: "translateY(-50%)",
          display: "flex",
          flexDirection: "column",
          gap: 5,
          zIndex: 60,
          pointerEvents: "none",
        }}
      >
        {mockSongs.map((_, i) => (
          <div
            key={i}
            style={{
              width: 3,
              height: i === currentIndex ? 18 : 6,
              borderRadius: 3,
              background: i === currentIndex
                ? "var(--accent-primary)"
                : "rgba(250,243,236,0.25)",
              transition: "height 0.3s ease, background 0.3s ease",
            }}
          />
        ))}
      </div>

      {/* ── Swipe hint (shows only at start) ── */}
      {currentIndex === 0 && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: [1, 0.4, 1] }}
          transition={{ repeat: 3, duration: 1.2, delay: 1.5 }}
          style={{
            position: "absolute",
            bottom: 140,
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
            zIndex: 60,
            pointerEvents: "none",
          }}
        >
          <ChevronUpIcon size={18} strokeWidth={2} style={{ color: "var(--text-secondary)" }} className="text-[var(--text-secondary)]" />
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: 11,
              color: "var(--text-secondary)",
              letterSpacing: "0.05em",
            }}
          >
            Vuốt lên
          </span>
        </motion.div>
      )}
    </div>
  );
}
