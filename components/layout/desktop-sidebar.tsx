"use client";

import Link from "next/link";
import { HomeIcon, FriendsIcon, ProfileIcon } from "@/components/icons";
import Avatar from "@/components/ui/avatar";
import ThemeToggle from "@/components/ui/theme-toggle";
import { useFeedStore } from "@/stores/feed";
import { useSocialStore } from "@/stores/social";

export default function DesktopSidebar() {
  const { feedType, setFeedType } = useFeedStore();
  const activeTab = feedType;

  return (
    <aside
      className="hidden md:flex fixed top-[60px] left-0 bottom-0 flex-col z-40"
      style={{
        width: 240,
        background: "var(--bg-primary)",
        borderRight: "1px solid var(--border-muted)",
        overflowY: "auto",
        scrollbarWidth: "none",
      }}
    >
      {/* Navigation */}
      <nav
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          padding: "16px 12px",
          borderBottom: "1px solid var(--border-muted)",
        }}
      >
        <NavItem
          icon={<HomeIcon size={22} strokeWidth={activeTab === "forYou" ? 2.5 : 1.8} />}
          label="For You"
          active={activeTab === "forYou"}
          onClick={() => setFeedType("forYou")}
        />
        <NavItem
          icon={<FriendsIcon size={22} strokeWidth={activeTab === "following" ? 2.5 : 1.8} />}
          label="Following"
          active={activeTab === "following"}
          onClick={() => setFeedType("following")}
        />
        <NavItem
          icon={<ProfileIcon size={22} strokeWidth={1.8} />}
          label="Profile"
          href="/profile"
        />
      </nav>

      {/* Suggested accounts */}
      <div style={{ flex: 1, padding: "20px 12px" }}>
        <h3
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
            padding: "0 10px",
            marginBottom: 12,
          }}
        >
          Gợi ý tài khoản
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <SuggestedAccount username="@chillies_music" name="Chillies" avatar="CH" />
          <SuggestedAccount username="@den_vau" name="Đen Vâu" avatar="ĐV" />
          <SuggestedAccount username="@vu_official" name="Vũ." avatar="V" />
          <SuggestedAccount username="@tlinh" name="tlinh" avatar="TL" />
        </div>
      </div>

      {/* Theme toggle */}
      <div
        style={{
          padding: "16px 20px",
          borderTop: "1px solid var(--border-muted)",
        }}
      >
        <ThemeToggle />
      </div>
    </aside>
  );
}

function NavItem({
  icon,
  label,
  active,
  onClick,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
  href?: string;
}) {
  const content = (
    <div
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 12px",
        borderRadius: 12,
        cursor: "pointer",
        transition: "background 0.15s, color 0.15s",
        background: active ? "var(--accent-muted)" : "transparent",
        color: active ? "var(--accent-primary)" : "var(--text-primary)",
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = "var(--bg-surface)";
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = "transparent";
      }}
    >
      <div style={{ color: active ? "var(--accent-primary)" : "var(--text-primary)", display: "flex" }}>
        {icon}
      </div>
      <span
        style={{
          fontSize: 15,
          fontWeight: active ? 700 : 500,
          color: active ? "var(--accent-primary)" : "var(--text-primary)",
        }}
      >
        {label}
      </span>
    </div>
  );

  if (href) {
    return <Link href={href} style={{ textDecoration: "none" }}>{content}</Link>;
  }
  return content;
}

function SuggestedAccount({
  username,
  name,
  avatar,
}: {
  username: string;
  name: string;
  avatar: string;
}) {
  const { isFollowing, toggleFollow } = useSocialStore();
  const followed = isFollowing(username);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "8px 10px",
        borderRadius: 12,
        cursor: "pointer",
        transition: "background 0.15s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "var(--bg-surface)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "transparent";
      }}
    >
      <Avatar initials={avatar} size={34} />
      <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1 }}>
        <span
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "var(--text-primary)",
            lineHeight: 1.3,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {username}
        </span>
        <span
          style={{
            fontSize: 12,
            color: "var(--text-secondary)",
            lineHeight: 1.3,
          }}
        >
          {name}
        </span>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleFollow(username);
        }}
        style={{
          padding: "4px 12px",
          borderRadius: 8,
          border: followed ? "1px solid var(--border-subtle)" : "none",
          background: followed ? "transparent" : "var(--accent-primary)",
          color: followed ? "var(--text-secondary)" : "var(--bg-primary)",
          fontSize: 11,
          fontWeight: 600,
          cursor: "pointer",
          flexShrink: 0,
          transition: "all 0.15s",
          fontFamily: "inherit",
        }}
      >
        {followed ? "Đã theo dõi" : "Theo dõi"}
      </button>
    </div>
  );
}
