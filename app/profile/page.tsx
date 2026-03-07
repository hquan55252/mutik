"use client";

import { useState } from "react";
import Avatar from "@/components/ui/Avatar";
import BottomNavBar from "@/components/ui/BottomNavBar";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import DesktopHeader from "@/components/layout/DesktopHeader";
import { mockSongs } from "@/data/mockSongs";
import { BookmarkIcon, HeartIcon } from "@/components/icons";
import ThemeToggle from "@/components/ui/ThemeToggle";

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<"liked" | "saved">("saved");

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] relative">
      <DesktopHeader />

      <div className="flex flex-1 overflow-hidden md:pt-[60px]">
        <DesktopSidebar />

        <main className="flex-1 overflow-y-auto w-full relative md:ml-[240px] pb-24 md:pb-8">
          {/* ── Profile Header ── */}
          <div className="flex flex-col items-center pt-8 pb-6 px-4">
            <Avatar initials="JV" size={96} className="mb-4 shadow-xl border-2 border-[var(--bg-surface)]" />
            <h1 className="font-display font-bold text-2xl tracking-wide">@jvke_official</h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">Pop Music Lover</p>

            {/* Stats */}
            <div className="flex justify-center gap-8 mt-5 mb-6 text-center">
              <div>
                <span className="block font-bold text-lg">124</span>
                <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Đang theo dõi</span>
              </div>
              <div>
                <span className="block font-bold text-lg">14.2K</span>
                <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Người theo dõi</span>
              </div>
              <div>
                <span className="block font-bold text-lg">892K</span>
                <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Thích</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button className="h-10 px-8 rounded-md font-medium text-[15px] bg-[var(--bg-surface)] hover:bg-[var(--bg-card)] border border-[var(--border-subtle)] transition-colors">
                Sửa hồ sơ
              </button>
              <button className="h-10 px-4 rounded-md font-medium text-[15px] bg-[var(--bg-surface)] hover:bg-[var(--bg-card)] border border-[var(--border-subtle)] transition-colors">
                Chia sẻ
              </button>
              <div className="md:hidden flex items-center">
                 <ThemeToggle />
              </div>
            </div>
          </div>

          {/* ── Tabs ── */}
          <div className="flex border-b border-[var(--border-muted)] sticky top-0 bg-[var(--bg-primary)] z-10">
            <button
              onClick={() => setActiveTab("saved")}
              className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 relative transition-colors ${
                activeTab === "saved" ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              }`}
            >
              <BookmarkIcon size={18} />
              Đã lưu
              {activeTab === "saved" && (
                <div className="absolute bottom-0 left-[20%] right-[20%] h-[2px] bg-[var(--accent-primary)] rounded-t-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("liked")}
              className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 relative transition-colors ${
                activeTab === "liked" ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              }`}
            >
              <HeartIcon size={18} />
              Đã thích
              {activeTab === "liked" && (
                <div className="absolute bottom-0 left-[20%] right-[20%] h-[2px] bg-[var(--accent-primary)] rounded-t-full" />
              )}
            </button>
          </div>

          {/* ── Grid View ── */}
          <div className="grid grid-cols-3 gap-1 p-1">
            {mockSongs.map((song) => (
              <div 
                key={song.id} 
                className="aspect-square relative flex items-center justify-center overflow-hidden cursor-pointer group"
              >
                {/* Simulated Album Cover Gradient */}
                <div 
                  className="absolute inset-0 bg-gradient-to-br transition-transform duration-300 group-hover:scale-110"
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${song.gradientFrom}, ${song.gradientTo})`
                  }}
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-300" />
                
                {/* Views/Likes count overlay */}
                <div className="absolute bottom-1 left-2 flex items-center gap-1 text-[11px] font-medium text-white/90 drop-shadow-md">
                  <HeartIcon size={12} strokeWidth={2.5} />
                  {song.likes}
                </div>
              </div>
            ))}
            {/* Duplicating for mock content volume */}
             {mockSongs.map((song) => (
              <div 
                key={song.id + 'dup'} 
                className="aspect-square relative flex items-center justify-center overflow-hidden cursor-pointer group"
              >
                <div 
                  className="absolute inset-0 bg-gradient-to-br transition-transform duration-300 group-hover:scale-110"
                  style={{
                    backgroundImage: `linear-gradient(135deg, ${song.gradientTo}, ${song.gradientFrom})`
                  }}
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-300" />
                <div className="absolute bottom-1 left-2 flex items-center gap-1 text-[11px] font-medium text-white/90 drop-shadow-md">
                  <HeartIcon size={12} strokeWidth={2.5} />
                  {song.likes}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      <BottomNavBar />
    </div>
  );
}
