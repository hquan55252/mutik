"use client";

import { HomeIcon, FriendsIcon, ProfileIcon } from "@/components/icons";
import Avatar from "@/components/ui/Avatar";
import { useState } from "react";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function DesktopSidebar() {
  const [activeTab, setActiveTab] = useState("forYou");

  return (
    <aside className="hidden md:flex fixed top-[60px] left-0 bottom-0 w-[240px] bg-[var(--bg-primary)] border-r border-[var(--border-subtle)] flex-col py-4 overflow-y-auto z-40">
      
      {/* ── Main Nav ── */}
      <nav className="flex flex-col gap-1 px-4 border-b border-[var(--border-muted)] pb-6 mb-4">
        <NavItem 
          icon={<HomeIcon size={24} strokeWidth={activeTab === "forYou" ? 2.5 : 1.8} />} 
          label="For You" 
          active={activeTab === "forYou"} 
          onClick={() => setActiveTab("forYou")}
        />
        <NavItem 
          icon={<FriendsIcon size={24} strokeWidth={activeTab === "following" ? 2.5 : 1.8} />} 
          label="Following" 
          active={activeTab === "following"} 
          onClick={() => setActiveTab("following")}
        />
        <NavItem 
          icon={<ProfileIcon size={24} strokeWidth={1.8} />} 
          label="Profile" 
          onClick={() => {}}
        />
      </nav>

      {/* ── Suggested Accounts ── */}
      <div className="px-4 flex-1">
        <h3 className="text-[var(--text-muted)] text-xs font-semibold uppercase tracking-wider mb-4 px-2">
          Gợi ý tài khoản
        </h3>
        <div className="flex flex-col gap-3">
          <SuggestedAccount username="@chillies_music" name="Chillies" avatar="CH" />
          <SuggestedAccount username="@den_vau" name="Đen Vâu" avatar="ĐV" />
          <SuggestedAccount username="@vu_official" name="Vũ." avatar="V" />
          <SuggestedAccount username="@tlinh" name="tlinh" avatar="TL" />
        </div>
      </div>

      <div className="px-6 py-4 mt-auto border-t border-[var(--border-muted)]">
        <ThemeToggle />
      </div>
    </aside>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`flex items-center gap-3 px-3 py-3 rounded-lg cursor-pointer transition-colors ${
        active 
          ? "text-[var(--accent-primary)] bg-[var(--accent-muted)]" 
          : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]"
      }`}
    >
      <div className={active ? "text-[var(--accent-primary)]" : "text-[var(--text-primary)]"}>
        {icon}
      </div>
      <span className={`text-[15px] ${active ? "font-bold text-[var(--accent-primary)]" : "font-semibold"}`}>
        {label}
      </span>
    </div>
  );
}

function SuggestedAccount({ username, name, avatar }: { username: string; name: string; avatar: string }) {
  return (
    <div className="flex items-center gap-3 px-2 py-1.5 rounded-lg cursor-pointer hover:bg-[var(--bg-surface)] transition-colors">
      <Avatar initials={avatar} size={32} />
      <div className="flex flex-col">
        <span className="text-sm font-semibold leading-tight text-[var(--text-primary)] hover:underline">{username}</span>
        <span className="text-xs text-[var(--text-secondary)]">{name}</span>
      </div>
    </div>
  );
}
