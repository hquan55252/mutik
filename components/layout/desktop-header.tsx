"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SearchIcon } from "@/components/icons";
import { useAuthStore } from "@/stores/auth";

export default function DesktopHeader() {
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  return (
    <header
      className="hidden md:flex fixed top-0 w-full z-50 items-center"
      style={{
        height: 60,
        background: "var(--bg-primary)",
        borderBottom: "1px solid var(--border-muted)",
      }}
    >
      {/*
       * ROOT-CAUSE FIX for misalignment:
       * The sidebar is exactly 240px. This logo section is also exactly 240px.
       * So the search bar starts right where the main content area starts —
       * visually aligned with the feed card below.
       */}
      <div
        style={{
          width: 240,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          borderRight: "1px solid var(--border-muted)",
          height: "100%",
        }}
      >
        <Link href="/" className="flex items-center gap-2.5 no-underline">
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "var(--accent-primary)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-playfair)",
                fontWeight: 700,
                fontSize: 20,
                color: "var(--bg-primary)",
                lineHeight: 1,
                paddingTop: 2,
              }}
            >
              M
            </span>
          </div>
          <span
            style={{
              fontFamily: "var(--font-playfair)",
              fontWeight: 600,
              fontSize: 22,
              color: "var(--text-primary)",
              letterSpacing: "0.02em",
            }}
          >
            Mutik
          </span>
        </Link>
      </div>

      {/*
       * ALIGNMENT FIX — 3-column grid matches page.tsx `justify-center`:
       *   col-1 (1fr) | col-2 search (up to 480px) | col-3 (1fr, actions right-justified)
       * Both spacer columns share equal remaining space → search center ==
       * content-area center == feed-card center (which is also justify-center).
       * No margin hacks, no translate. Pure grid.
       */}
      <div
        style={{
          flex: 1,
          display: "grid",
          gridTemplateColumns: "1fr minmax(0, 480px) 1fr",
          alignItems: "center",
          padding: "0 24px",
          height: "100%",
          columnGap: 16,
        }}
      >
      {/* col-1: empty spacer */}
      <div />

      {/* col-2: Search — always centered in content area */}
      <div
        style={{
          position: "relative",
          width: "100%",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 14,
            top: "50%",
            transform: "translateY(-50%)",
            pointerEvents: "none",
            color: "var(--text-muted)",
            display: "flex",
          }}
        >
          <SearchIcon size={16} strokeWidth={2} />
        </div>
        <input
          type="text"
          placeholder="Tìm kiếm..."
          readOnly
          onClick={() => router.push("/search")}
          style={{
            width: "100%",
            height: 38,
            borderRadius: 20,
            border: "1px solid var(--border-subtle)",
            background: "var(--bg-surface)",
            padding: "0 16px 0 40px",
            fontSize: 14,
            color: "var(--text-primary)",
            outline: "none",
            transition: "border-color 0.2s, box-shadow 0.2s",
            fontFamily: "inherit",
            cursor: "pointer",
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = "var(--accent-primary)";
            e.currentTarget.style.boxShadow = "0 0 0 2px rgba(201, 147, 90, 0.1)";
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = "var(--border-subtle)";
            e.currentTarget.style.boxShadow = "none";
          }}
        />
      </div>

      {/* col-3: Right actions — right-justified inside the third grid column */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 12 }}>
        <Link
          href="/upload"
          style={{
            height: 36,
            padding: "0 16px",
            borderRadius: 10,
            border: "1px solid var(--border-subtle)",
            background: "var(--bg-surface)",
            color: "var(--text-primary)",
            fontSize: 13,
            fontWeight: 500,
            cursor: "pointer",
            transition: "background 0.2s, border-color 0.2s",
            fontFamily: "inherit",
            textDecoration: "none",
            display: "inline-flex",
            alignItems: "center",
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
          Tải lên
        </Link>

        {isAuthenticated ? (
          <div ref={menuRef} style={{ position: "relative" }}>
            <button
              onClick={() => setMenuOpen((p) => !p)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                height: 36,
                padding: "0 4px 0 4px",
                borderRadius: 22,
                border: "1px solid var(--border-subtle)",
                background: "var(--bg-surface)",
                cursor: "pointer",
                transition: "border-color 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--accent-primary)";
              }}
              onMouseLeave={(e) => {
                if (!menuOpen) e.currentTarget.style.borderColor = "var(--border-subtle)";
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "var(--bg-primary)",
                  fontFamily: "var(--font-playfair)",
                }}
              >
                {user?.avatar || user?.displayName?.charAt(0) || "U"}
              </div>
              <span
                className="material-symbols-outlined"
                style={{
                  fontSize: 18,
                  color: "var(--text-muted)",
                  transition: "transform 0.2s",
                  transform: menuOpen ? "rotate(180deg)" : "rotate(0)",
                  marginRight: 4,
                }}
              >
                expand_more
              </span>
            </button>

            {/* Dropdown */}
            {menuOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)",
                  right: 0,
                  width: 220,
                  borderRadius: 16,
                  background: "#1E1610",
                  border: "1px solid rgba(201, 147, 90, 0.15)",
                  boxShadow: "0 12px 40px rgba(0, 0, 0, 0.6)",
                  padding: "8px",
                  zIndex: 100,
                  animation: "fadeInDown 0.15s ease-out",
                }}
              >
                {/* User info */}
                <div
                  style={{
                    padding: "12px 14px",
                    borderBottom: "1px solid rgba(201, 147, 90, 0.1)",
                    marginBottom: 4,
                  }}
                >
                  <p style={{ fontSize: 14, fontWeight: 600, color: "#FAF3EC" }}>
                    {user?.displayName}
                  </p>
                  <p style={{ fontSize: 12, color: "#A08060", marginTop: 2 }}>
                    {user?.email}
                  </p>
                </div>

                <DropdownItem
                  icon="person"
                  label="Hồ sơ"
                  href="/profile"
                  onClick={() => setMenuOpen(false)}
                />
                <DropdownItem
                  icon="settings"
                  label="Cài đặt"
                  href="/settings"
                  onClick={() => setMenuOpen(false)}
                />
                <div
                  style={{
                    height: 1,
                    background: "rgba(201, 147, 90, 0.1)",
                    margin: "4px 0",
                  }}
                />
                <DropdownItem
                  icon="logout"
                  label="Đăng xuất"
                  danger
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                  }}
                />
              </div>
            )}
          </div>
        ) : (
          <Link
            href="/login"
            style={{
              height: 36,
              padding: "0 20px",
              borderRadius: 10,
              background: "var(--accent-primary)",
              color: "var(--bg-primary)",
              fontSize: 13,
              fontWeight: 600,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              transition: "opacity 0.2s",
              fontFamily: "inherit",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.9")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          >
            Đăng nhập
          </Link>
        )}
      </div>
      </div>{/* end content-area header */}
    </header>
  );
}

function DropdownItem({
  icon,
  label,
  href,
  danger,
  onClick,
}: {
  icon: string;
  label: string;
  href?: string;
  danger?: boolean;
  onClick?: () => void;
}) {
  const content = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 14px",
        borderRadius: 10,
        cursor: "pointer",
        transition: "background 0.15s",
        color: danger ? "#E8655A" : "#FAF3EC",
        fontSize: 14,
        fontWeight: 500,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "rgba(201, 147, 90, 0.08)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
      }}
      onClick={onClick}
    >
      <span
        className="material-symbols-outlined"
        style={{
          fontSize: 20,
          fontVariationSettings: "'FILL' 0",
          color: danger ? "#E8655A" : "#A08060",
        }}
      >
        {icon}
      </span>
      {label}
    </div>
  );

  if (href) {
    return <Link href={href} style={{ textDecoration: "none" }}>{content}</Link>;
  }
  return content;
}
