"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Avatar from "@/components/ui/avatar";
import { MOCK_COMMENTS } from "../constants";
import type { Comment } from "../types";

interface CommentsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  songId: string;
  commentCount: number;
}

export default function CommentsDrawer({
  isOpen,
  onClose,
  songId,
  commentCount,
}: CommentsDrawerProps) {
  const comments = MOCK_COMMENTS[songId] || MOCK_COMMENTS.default;
  const [inputValue, setInputValue] = useState("");
  const [localComments, setLocalComments] = useState<Comment[]>(comments);

  const handlePost = () => {
    if (!inputValue.trim()) return;
    const newComment: Comment = {
      id: `new-${Date.now()}`,
      userId: "me",
      username: "@you",
      userAvatar: "YO",
      text: inputValue.trim(),
      likes: 0,
      timeAgo: "vừa xong",
    };
    setLocalComments((prev) => [newComment, ...prev]);
    setInputValue("");
  };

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
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.5)",
              zIndex: 200,
            }}
          />

          {/* Drawer */}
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
              maxHeight: "70vh",
              zIndex: 201,
              borderRadius: "20px 20px 0 0",
              background: "#1E1610",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {/* Handle + Header */}
            <div style={{ padding: "12px 20px 14px", borderBottom: "1px solid rgba(201,147,90,0.1)", flexShrink: 0 }}>
              <div style={{ width: 36, height: 4, borderRadius: 2, background: "rgba(250,243,236,0.2)", margin: "0 auto 14px" }} />
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "#FAF3EC" }}>
                  {commentCount.toLocaleString()} bình luận
                </h3>
                <button
                  onClick={onClose}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#A08060",
                    fontSize: 20,
                    padding: 4,
                    display: "flex",
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 22, fontVariationSettings: "'FILL' 0" }}>close</span>
                </button>
              </div>
            </div>

            {/* Comments list */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "16px 20px",
                scrollbarWidth: "none",
              }}
            >
              {localComments.map((c) => (
                <CommentRow key={c.id} comment={c} />
              ))}
            </div>

            {/* Input bar */}
            <div
              style={{
                padding: "12px 16px",
                paddingBottom: "calc(12px + env(safe-area-inset-bottom, 0px))",
                borderTop: "1px solid rgba(201,147,90,0.1)",
                display: "flex",
                gap: 10,
                alignItems: "center",
                flexShrink: 0,
              }}
            >
              <Avatar initials="YO" size={32} />
              <input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handlePost(); }}
                placeholder="Thêm bình luận..."
                onClick={(e) => e.stopPropagation()}
                style={{
                  flex: 1,
                  height: 40,
                  borderRadius: 20,
                  border: "1px solid rgba(201,147,90,0.2)",
                  background: "#2C1F14",
                  padding: "0 16px",
                  fontSize: 14,
                  color: "#FAF3EC",
                  outline: "none",
                  fontFamily: "inherit",
                }}
              />
              <button
                onClick={handlePost}
                disabled={!inputValue.trim()}
                style={{
                  background: "none",
                  border: "none",
                  cursor: inputValue.trim() ? "pointer" : "default",
                  color: inputValue.trim() ? "#C9935A" : "#8D623F",
                  fontWeight: 600,
                  fontSize: 14,
                  padding: "0 4px",
                  transition: "color 0.15s",
                }}
              >
                Đăng
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function CommentRow({ comment }: { comment: Comment }) {
  const [liked, setLiked] = useState(comment.isLiked || false);
  const [likes, setLikes] = useState(comment.likes);

  return (
    <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
      <Avatar initials={comment.userAvatar} size={34} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#FAF3EC" }}>
            {comment.username}
          </span>
          <span style={{ fontSize: 11, color: "#8D623F" }}>{comment.timeAgo}</span>
        </div>
        <p style={{ fontSize: 14, color: "rgba(250,243,236,0.85)", lineHeight: 1.45, marginTop: 4 }}>
          {comment.text}
        </p>
        <button
          onClick={() => {
            setLiked((p) => !p);
            setLikes((p) => (liked ? p - 1 : p + 1));
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            marginTop: 6,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: liked ? "#E8B48A" : "#8D623F",
            fontSize: 12,
            fontWeight: 500,
            padding: 0,
            transition: "color 0.15s",
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 16, fontVariationSettings: liked ? "'FILL' 1" : "'FILL' 0" }}>
            favorite
          </span>
          {likes > 0 && likes}
        </button>
      </div>
    </div>
  );
}
