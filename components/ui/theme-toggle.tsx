"use client";

import { useTheme } from "next-themes";
import { useMounted } from "@/hooks/use-mounted";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();

  if (!mounted) {
    return (
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          background: "var(--bg-surface)",
          opacity: 0.5,
        }}
      />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Chuyển sang sáng" : "Chuyển sang tối"}
      style={{
        position: "relative",
        width: 40,
        height: 40,
        borderRadius: "50%",
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        transition: "background 0.2s, border-color 0.2s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "var(--bg-card)";
        e.currentTarget.style.borderColor = "var(--accent-primary)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "var(--bg-surface)";
        e.currentTarget.style.borderColor = "var(--border-subtle)";
      }}
    >
      {/* Moon icon — visible in dark mode */}
      <span
        className="material-symbols-outlined"
        style={{
          fontSize: 20,
          position: "absolute",
          color: "#F1D0AE",
          fontVariationSettings: "'FILL' 1",
          opacity: isDark ? 1 : 0,
          transform: isDark ? "scale(1) rotate(0deg)" : "scale(0.6) rotate(-30deg)",
          transition: "opacity 0.3s ease, transform 0.3s ease",
        }}
      >
        dark_mode
      </span>

      {/* Sun icon — visible in light mode */}
      <span
        className="material-symbols-outlined"
        style={{
          fontSize: 22,
          position: "absolute",
          color: "#B26A38",
          fontVariationSettings: "'FILL' 1",
          opacity: isDark ? 0 : 1,
          transform: isDark ? "scale(0.6) rotate(30deg)" : "scale(1) rotate(0deg)",
          transition: "opacity 0.3s ease, transform 0.3s ease",
        }}
      >
        light_mode
      </span>
    </button>
  );
}
