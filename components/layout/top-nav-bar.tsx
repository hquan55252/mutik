"use client";

import { useFeedStore } from "@/stores/feed";

export default function TopNavBar() {
  const { feedType, setFeedType } = useFeedStore();

  return (
    <div
      className="flex md:hidden"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        alignItems: "center",
        justifyContent: "center",
        padding: "env(safe-area-inset-top, 14px) 24px 10px",
        gap: 28,
        background:
          "linear-gradient(to bottom, rgba(16,12,8,0.72) 0%, transparent 100%)",
      }}
    >
      <Tab
        label="Following"
        active={feedType === "following"}
        onClick={() => setFeedType("following")}
      />
      <Tab
        label="For You"
        active={feedType === "forYou"}
        onClick={() => setFeedType("forYou")}
      />
    </div>
  );
}

function Tab({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        padding: "10px 0 8px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 5,
        color: active ? "#FAF3EC" : "rgba(250,243,236,0.55)",
        transition: "color 0.2s",
      }}
    >
      <span
        style={{
          fontSize: 15,
          fontWeight: active ? 600 : 400,
          letterSpacing: "0.01em",
          color: "inherit",
        }}
      >
        {label}
      </span>
      <span
        style={{
          height: 2,
          width: active ? 24 : 0,
          background: "var(--accent-primary)",
          borderRadius: 2,
          transition: "width 0.25s ease",
          boxShadow: active ? "0 0 8px var(--accent-primary)" : "none",
        }}
      />
    </button>
  );
}
