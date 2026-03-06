"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HeartIcon, CommentIcon, BookmarkIcon, ShareIcon } from "@/components/icons";
import Avatar from "./Avatar";
import { Song, formatLikes } from "@/data/mockSongs";

interface ActionColumnProps {
  song: Song;
}

export default function ActionColumn({ song }: ActionColumnProps) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likeCount, setLikeCount] = useState(song.likes);

  const handleLike = () => {
    setLiked((prev) => {
      const next = !prev;
      setLikeCount((c) => (next ? c + 1 : c - 1));
      return next;
    });
  };

  return (
    <div
      style={{
        position: "absolute",
        right: 12,
        bottom: 100,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
        zIndex: 20,
      }}
    >
      {/* Avatar */}
      <Avatar
        initials={song.userAvatar}
        size={44}
        showBadge={true}
        gradient={{
          from: song.gradientFrom,
          via: song.gradientVia,
          to: song.gradientTo,
        }}
      />

      {/* Like */}
      <ActionButton
        onClick={handleLike}
        count={formatLikes(likeCount)}
        active={liked}
        icon={
          <HeartIcon
            size={28}
            filled={liked}
            strokeWidth={liked ? 0 : 1.8}
          />
        }
        activeColor="#E8B48A"
      />

      {/* Comment */}
      <ActionButton
        onClick={() => {}}
        count={formatLikes(song.comments)}
        icon={<CommentIcon size={26} strokeWidth={1.8} />}
      />

      {/* Save */}
      <ActionButton
        onClick={() => setSaved((p) => !p)}
        count={formatLikes(song.saves)}
        active={saved}
        icon={
          <BookmarkIcon
            size={26}
            filled={saved}
            strokeWidth={saved ? 0 : 1.8}
          />
        }
        activeColor="#C9935A"
      />

      {/* Share */}
      <ActionButton
        onClick={() => {}}
        count={formatLikes(song.shares)}
        icon={<ShareIcon size={26} strokeWidth={1.8} />}
      />
    </div>
  );
}

function ActionButton({
  icon,
  count,
  onClick,
  active = false,
  activeColor = "var(--accent-primary)",
}: {
  icon: React.ReactNode;
  count: string;
  onClick: () => void;
  active?: boolean;
  activeColor?: string;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        background: "none",
        border: "none",
        cursor: "pointer",
        color: active ? activeColor : "var(--text-primary)",
        padding: 0,
        transition: "color 0.2s",
      }}
    >
      <motion.div
        whileTap={{ scale: 0.75 }}
        whileHover={{ scale: 1.1 }}
        transition={{ type: "spring", stiffness: 500, damping: 20 }}
      >
        {icon}
      </motion.div>
      <span
        style={{
          fontSize: 11,
          fontWeight: 500,
          fontFamily: "var(--font-body)",
          letterSpacing: "0.02em",
          color: "var(--text-primary)",
        }}
      >
        {count}
      </span>
    </button>
  );
}
