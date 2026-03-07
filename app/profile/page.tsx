"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Avatar from "@/components/ui/avatar";
import BottomNavBar from "@/components/layout/bottom-nav-bar";
import DesktopSidebar from "@/components/layout/desktop-sidebar";
import DesktopHeader from "@/components/layout/desktop-header";
import ThemeToggle from "@/components/ui/theme-toggle";
import EditProfileModal from "@/features/profile/components/edit-profile-modal";
import FullPlayerModal from "@/features/feed/components/full-player-modal";
import ErrorState from "@/components/ui/error-state";
import { useLibraryStore } from "@/stores/library";
import { useSocialStore } from "@/stores/social";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import { useAsync } from "@/hooks/use-async";
import { getUserProfile, getLibrary } from "@/services/api/profile.service";
import type { UserProfile } from "@/services/api/profile.service";
import { formatLikes } from "@/lib/format";
import type { Song } from "@/types/song";

type ProfileTab = "saved" | "liked" | "recent";

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState<ProfileTab>("saved");
  const [editOpen, setEditOpen] = useState(false);
  const [playerSong, setPlayerSong] = useState<Song | null>(null);

  const { likedIds, savedIds, recentIds } = useLibraryStore();
  const { following } = useSocialStore();
  const { playSong } = useAudioPlayer();

  // --- Async profile loading via service layer ---
  // TODO: When real API is ready, getUserProfile will fetch from backend.
  const {
    data: profile,
    isLoading: isProfileLoading,
    isError: isProfileError,
    retry: retryProfile,
  } = useAsync(getUserProfile, { immediate: true });

  // TODO: When real API is ready, getLibrary will fetch user's library from backend.
  //       For now it resolves mock songs from IDs.
  const {
    data: library,
    isLoading: isLibraryLoading,
    isError: isLibraryError,
    execute: loadLibrary,
    retry: retryLibrary,
  } = useAsync(getLibrary);

  // Load library when store IDs change
  useEffect(() => {
    loadLibrary([...likedIds], [...savedIds], recentIds);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [likedIds.size, savedIds.size, recentIds.length]);

  const isLoading = isProfileLoading || isLibraryLoading;

  const likedSongs = library?.likedSongs ?? [];
  const savedSongs = library?.savedSongs ?? [];
  const recentSongs = library?.recentSongs ?? [];
  const followedArtists = library?.followedArtists ?? [];

  const tabSongs: Record<ProfileTab, Song[]> = {
    liked: likedSongs,
    saved: savedSongs,
    recent: recentSongs,
  };
  const songs = tabSongs[activeTab];

  const tabs: { id: ProfileTab; label: string; icon: string; count: number }[] = [
    { id: "saved", label: "Đã lưu", icon: "bookmark", count: savedSongs.length },
    { id: "liked", label: "Đã thích", icon: "favorite", count: likedSongs.length },
    { id: "recent", label: "Gần đây", icon: "history", count: recentSongs.length },
  ];

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] relative">
      <DesktopHeader />

      <div className="flex flex-1 overflow-hidden md:pt-[60px]">
        <DesktopSidebar />

        <main className="flex-1 overflow-y-auto w-full relative md:ml-[240px] pb-24 md:pb-8">
          {/* Profile header */}
          {isProfileLoading ? (
            <ProfileHeaderSkeleton />
          ) : isProfileError ? (
            <div style={{ padding: "24px 16px" }}>
              <ErrorState variant="fetch" onRetry={retryProfile} compact />
            </div>
          ) : (
            <ProfileHeader
              profile={profile}
              followingCount={following.size}
              likeCount={likedIds.size}
              onEditOpen={() => setEditOpen(true)}
            />
          )}

          {/* Followed artists row */}
          {followedArtists.length > 0 && (
            <div style={{ padding: "0 16px 16px" }}>
              <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10 }}>
                Đang theo dõi
              </p>
              <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 4 }}>
                {followedArtists.map((artist) => (
                  <div key={artist.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, flexShrink: 0 }}>
                    <div style={{
                      width: 52, height: 52, borderRadius: "50%",
                      background: `linear-gradient(135deg, ${artist.gradientFrom}, ${artist.gradientTo})`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 14, fontWeight: 700, color: "#FAF3EC",
                    }}>
                      {artist.avatar}
                    </div>
                    <span style={{ fontSize: 11, color: "var(--text-muted)", maxWidth: 64, textAlign: "center", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {artist.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex border-b border-[var(--border-muted)] sticky top-0 bg-[var(--bg-primary)] z-10">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 py-3 text-sm font-semibold flex items-center justify-center gap-2 relative transition-colors ${
                  activeTab === tab.id ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                }`}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 17, fontVariationSettings: activeTab === tab.id ? "'FILL' 1" : "'FILL' 0" }}>
                  {tab.icon}
                </span>
                {tab.label}
                {tab.count > 0 && (
                  <span style={{ fontSize: 10, background: "rgba(201,147,90,0.2)", color: "var(--accent-primary)", borderRadius: 8, padding: "1px 5px", fontWeight: 600 }}>
                    {tab.count}
                  </span>
                )}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-[15%] right-[15%] h-[2px] bg-[var(--accent-primary)] rounded-t-full" />
                )}
              </button>
            ))}
          </div>

          {/* Grid */}
          {isLibraryLoading ? (
            <LibraryGridSkeleton />
          ) : isLibraryError ? (
            <div style={{ padding: "24px 16px" }}>
              <ErrorState variant="fetch" onRetry={retryLibrary} />
            </div>
          ) : songs.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "56px 24px", gap: 12, color: "var(--text-muted)" }}>
              <span className="material-symbols-outlined" style={{ fontSize: 48, opacity: 0.35 }}>
                {activeTab === "liked" ? "favorite" : activeTab === "saved" ? "bookmark" : "history"}
              </span>
              <p style={{ fontSize: 14, textAlign: "center" }}>
                {activeTab === "liked" && "Chưa thích bài hát nào. Lướt feed và bấm ❤️!"}
                {activeTab === "saved" && "Chưa có bài hát nào được lưu."}
                {activeTab === "recent" && "Chưa nghe bài nào gần đây."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1 p-1">
              {songs.map((song) => (
                <motion.div
                  key={song.id}
                  whileHover={{ scale: 0.97 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => { playSong(song, "full", "library"); setPlayerSong(song); }}
                  className="aspect-square relative flex items-end overflow-hidden cursor-pointer rounded-sm"
                  style={{ background: `linear-gradient(135deg, ${song.gradientFrom}, ${song.gradientTo})` }}
                >
                  <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top, rgba(0,0,0,0.7) 0%, transparent 50%)" }} />
                  <div style={{ position: "relative", padding: "6px 8px", width: "100%" }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: "#FAF3EC", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {song.title}
                    </p>
                    <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 10, color: "#E8B48A", fontVariationSettings: "'FILL' 1" }}>favorite</span>
                      <span style={{ fontSize: 9, color: "rgba(250,243,236,0.7)" }}>{formatLikes(song.likes)}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </main>
      </div>

      <BottomNavBar />
      <EditProfileModal isOpen={editOpen} onClose={() => setEditOpen(false)} />
      <FullPlayerModal song={playerSong} isOpen={!!playerSong} onClose={() => setPlayerSong(null)} source="library" />
    </div>
  );
}

/* ── Profile header (extracted for loading state swap) ── */
function ProfileHeader({
  profile,
  followingCount,
  likeCount,
  onEditOpen,
}: {
  profile: UserProfile | null;
  followingCount: number;
  likeCount: number;
  onEditOpen: () => void;
}) {
  const p = profile;
  return (
    <div className="flex flex-col items-center pt-8 pb-6 px-4">
      <Avatar initials={p?.avatar ?? "MF"} size={96} className="mb-4 shadow-xl border-2 border-[var(--bg-surface)]" />
      <h1 className="font-display font-bold text-2xl tracking-wide">{p?.displayName ?? "Melody Fan"}</h1>
      <p className="text-sm text-[var(--text-secondary)] mt-1">{p?.username ?? "@melodyfan"}</p>
      <p className="text-xs text-[var(--text-muted)] mt-1 max-w-[220px] text-center">{p?.bio ?? ""}</p>

      <div className="flex justify-center gap-8 mt-5 mb-6 text-center">
        <div>
          <span className="block font-bold text-lg">{p?.following ?? followingCount}</span>
          <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Đang theo dõi</span>
        </div>
        <div>
          <span className="block font-bold text-lg">{p?.followers ?? 142}</span>
          <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Người theo dõi</span>
        </div>
        <div>
          <span className="block font-bold text-lg">{formatLikes(p?.totalLikes ?? likeCount * 58400)}</span>
          <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Thích</span>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onEditOpen}
          className="h-10 px-8 rounded-md font-medium text-[15px] bg-[var(--bg-surface)] hover:bg-[var(--bg-card)] border border-[var(--border-subtle)] transition-colors"
        >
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
  );
}

/* ── Profile header skeleton ── */
function ProfileHeaderSkeleton() {
  return (
    <div className="flex flex-col items-center pt-8 pb-6 px-4">
      <div style={{ width: 96, height: 96, borderRadius: "50%", background: "rgba(201,147,90,0.08)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%", marginBottom: 16 }} />
      <div style={{ height: 24, width: 140, borderRadius: 8, background: "rgba(201,147,90,0.08)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%", marginBottom: 8 }} />
      <div style={{ height: 14, width: 100, borderRadius: 6, background: "rgba(201,147,90,0.06)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%", marginBottom: 6 }} />
      <div style={{ height: 12, width: 180, borderRadius: 6, background: "rgba(201,147,90,0.04)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%" }} />
      <div className="flex justify-center gap-8 mt-5 mb-6">
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{ height: 22, width: 30, borderRadius: 6, background: "rgba(201,147,90,0.08)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%" }} />
            <div style={{ height: 10, width: 60, borderRadius: 4, background: "rgba(201,147,90,0.05)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%" }} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Library grid skeleton ── */
function LibraryGridSkeleton() {
  return (
    <div className="grid grid-cols-3 gap-1 p-1">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="aspect-square rounded-sm"
          style={{ background: "rgba(201,147,90,0.06)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%" }}
        />
      ))}
    </div>
  );
}
