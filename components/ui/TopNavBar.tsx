"use client";

import { useState } from "react";

type FeedTab = "forYou" | "following";

export default function TopNavBar() {
  const [active, setActive] = useState<FeedTab>("forYou");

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
        paddingTop: "env(safe-area-inset-top, 16px)",
        padding: "env(safe-area-inset-top, 16px) 24px 0",
        gap: 24,
        background: "linear-gradient(to bottom, rgba(16,12,8,0.7) 0%, transparent 100%)",
      }}
    >
      <Tab
        label="Following"
        active={active === "following"}
        onClick={() => setActive("following")}
      />
      <Tab
        label="For You"
        active={active === "forYou"}
        onClick={() => setActive("forYou")}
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
      onClick={onClick}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        paddingBottom: 8,
        paddingTop: 12,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        color: active ? "var(--text-primary)" : "var(--text-secondary)",
        transition: "color 0.2s",
      }}
    >
      <span
        style={{
          fontFamily: "var(--font-body)",
          fontSize: 15,
          fontWeight: active ? 600 : 400,
          letterSpacing: "0.01em",
          color: "inherit",
        }}
      >
        {label}
      </span>
      {/* Underline indicator */}
      <span
        style={{
          height: 2,
          width: active ? "100%" : 0,
          background: "var(--accent-primary)",
          borderRadius: 1,
          transition: "width 0.25s ease",
          boxShadow: active ? "0 0 8px var(--accent-primary)" : "none",
        }}
      />
    </button>
  );
}
