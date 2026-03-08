"use client";

import { motion } from "framer-motion";
import { HeartIcon, CommentIcon, BookmarkIcon, ShareIcon } from "@/components/icons";
import { SpotifyIcon } from "@/components/icons";
import Avatar from "@/components/ui/avatar";
import type { Song } from "@/types/song";
import { formatLikes } from "@/lib/format";
import { useLibraryStore } from "@/stores/library";
import { useMutationStore } from "@/stores/mutation";
import { toggleLikeSong, toggleSaveSong } from "@/services/actions";
import CommentsDrawer from "./comments-drawer";
import ShareModal from "./share-modal";
import { useState } from "react";

interface ActionColumnProps {
  song: Song;
}

export default function ActionColumn({ song }: ActionColumnProps) {
  const liked = useLibraryStore((s) => s.likedIds.includes(song.id));
  const saved = useLibraryStore((s) => s.savedIds.includes(song.id));
  const likePending = useMutationStore((s) => s.isPending(`like:${song.id}`));
  const savePending = useMutationStore((s) => s.isPending(`save:${song.id}`));
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const handleLike = () => toggleLikeSong(song.id);
  const handleSave = () => toggleSaveSong(song.id);

  return (
    <>
      <div
        style={{
          position: "absolute",
          right: 10,
          bottom: 88,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          zIndex: 20,
        }}
      >
        <Avatar
          initials={song.userAvatar}
          size={42}
          showBadge
          gradientColors={[song.gradientFrom, song.gradientVia, song.gradientTo]}
        />

        <ActionButton
          onClick={handleLike}
          count={formatLikes(liked ? song.likes + 1 : song.likes)}
          active={liked}
          activeColor="#E8B48A"
          pending={likePending}
          icon={<HeartIcon size={26} filled={liked} strokeWidth={liked ? 0 : 1.8} />}
        />

        <ActionButton
          onClick={() => setCommentsOpen(true)}
          count={formatLikes(song.comments)}
          icon={<CommentIcon size={24} strokeWidth={1.8} />}
        />

        <ActionButton
          onClick={handleSave}
          count={formatLikes(saved ? song.saves + 1 : song.saves)}
          active={saved}
          activeColor="#C9935A"
          pending={savePending}
          icon={<BookmarkIcon size={24} filled={saved} strokeWidth={saved ? 0 : 1.8} />}
        />

        <ActionButton
          onClick={() => setShareOpen(true)}
          count={formatLikes(song.shares)}
          icon={<ShareIcon size={24} strokeWidth={1.8} />}
        />

        <motion.a
          href={
            song.spotifyId
              ? `https://open.spotify.com/track/${song.spotifyId}`
              : `https://open.spotify.com/search/${encodeURIComponent(song.title + " " + song.artist)}`
          }
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          whileTap={{ scale: 0.88 }}
          whileHover={{ scale: 1.08 }}
          transition={{ type: "spring", stiffness: 500, damping: 20 }}
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "rgba(16,12,8,0.65)",
            border: "1px solid rgba(29,185,84,0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#1DB954",
            textDecoration: "none",
          }}
          aria-label="Open in Spotify"
        >
          <SpotifyIcon size={17} />
        </motion.a>
      </div>

      <CommentsDrawer
        isOpen={commentsOpen}
        onClose={() => setCommentsOpen(false)}
        songId={song.id}
        commentCount={song.comments}
      />
      <ShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        song={song}
      />
    </>
  );
}

function ActionButton({
  icon,
  count,
  onClick,
  active = false,
  activeColor = "var(--accent-primary)",
  pending = false,
}: {
  icon: React.ReactNode;
  count: string;
  onClick: () => void;
  active?: boolean;
  activeColor?: string;
  pending?: boolean;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        if (!pending) onClick();
      }}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 3,
        background: "none",
        border: "none",
        cursor: pending ? "default" : "pointer",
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
          letterSpacing: "0.02em",
          color: "rgba(250,243,236,0.85)",
        }}
      >
        {count}
      </span>
    </button>
  );
}
