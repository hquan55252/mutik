"use client";

import { Suspense, useState, useEffect, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { SearchIcon } from "@/components/icons";
import DesktopSidebar from "@/components/layout/desktop-sidebar";
import BottomNavBar from "@/components/layout/bottom-nav-bar";
import { searchAll, getGenreTags, getTrendingSongs, type GroupedSearchResult } from "@/services/search";
import { formatLikes } from "@/lib/format";
import { useSearchStore } from "@/stores/search";
import { useSocialStore } from "@/stores/social";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import { useAsync } from "@/hooks/use-async";
import ErrorState from "@/components/ui/error-state";
import type { Song } from "@/types/song";
import type { Artist } from "@/types/artist";
import FullPlayerModal from "@/features/feed/components/full-player-modal";
import { usePlayerStore } from "@/stores/player";

export default function SearchPage() {
  return (
    <Suspense>
      <SearchPageContent />
    </Suspense>
  );
}

function SearchPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQ);
  const [playerSong, setPlayerSong] = useState<Song | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { recentQueries, addRecent, removeRecent, clearRecent } = useSearchStore();
  const { playSong } = useAudioPlayer();

  // Search queries enabled providers in parallel and merges results
  const {
    data: results,
    isLoading: isSearching,
    isError: isSearchError,
    error: searchError,
    execute: executeSearch,
    reset: resetSearch,
    retry: retrySearch,
  } = useAsync(searchAll);

  const setIsSearchFocused = usePlayerStore((s) => s.setIsSearchFocused);

  // Clear focus state when leaving the search page
  useEffect(() => {
    return () => setIsSearchFocused(false);
  }, [setIsSearchFocused]);

  const searchResults: GroupedSearchResult = results ?? { songs: [], artists: [], genres: [], totalSongs: 0, totalArtists: 0 };
  const hasSearched = !!(results || isSearching || isSearchError);

  // Debounced search execution
  useEffect(() => {
    if (!query.trim()) {
      resetSearch();
      return;
    }
    const timer = setTimeout(async () => {
      const res = await executeSearch(query);
      if (res) addRecent(query);
    }, 300);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const goBack = useCallback(() => router.push("/"), [router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") goBack(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [goBack]);

  const genres = getGenreTags();
  const trending = getTrendingSongs();

  const handleSongClick = (song: Song) => {
    playSong(song, "full", "search");
    setPlayerSong(song);
  };
  const handleArtistClick = (_artist: Artist) => {
    setQuery(_artist.name);
  };
  const hasResults = searchResults.songs.length > 0 || searchResults.artists.length > 0 || searchResults.genres.length > 0;

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden bg-[var(--bg-primary)]">
      {/* Desktop header */}
      <header
        className="hidden md:flex fixed top-0 w-full z-50 items-center"
        style={{ height: 60, background: "var(--bg-primary)", borderBottom: "1px solid var(--border-muted)" }}
      >
        <div style={{ width: 240, flexShrink: 0, display: "flex", alignItems: "center", padding: "0 20px", borderRight: "1px solid var(--border-muted)", height: "100%", gap: 10 }}>
          <button onClick={goBack} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", alignItems: "center", padding: 4, borderRadius: 8 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 22 }}>arrow_back</span>
          </button>
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 18, color: "var(--accent-primary)", letterSpacing: "-0.01em" }}>mutik</span>
        </div>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr minmax(0, 560px) 1fr", alignItems: "center", height: "100%", padding: "0 24px" }}>
          <div />
          <div style={{ position: "relative" }}>
            <div style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "var(--text-muted)", display: "flex" }}>
              <SearchIcon size={16} strokeWidth={2} />
            </div>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
              placeholder="Tìm bài hát, nghệ sĩ, thể loại..."
              autoFocus
              style={{ width: "100%", height: 38, borderRadius: 20, border: "1.5px solid var(--accent-primary)", background: "var(--bg-surface)", padding: "0 40px 0 40px", fontSize: 14, color: "var(--text-primary)", outline: "none", fontFamily: "inherit" }}
            />
            {query && (
              <button onClick={() => setQuery("")} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", fontSize: 18, lineHeight: 1 }}>
                &times;
              </button>
            )}
          </div>
          <div />
        </div>
      </header>

      {/* Mobile header */}
      <div className="flex md:hidden items-center gap-3" style={{ padding: "10px 16px", borderBottom: "1px solid var(--border-muted)", background: "var(--bg-primary)", flexShrink: 0 }}>
        <button onClick={goBack} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex" }}>
          <span className="material-symbols-outlined" style={{ fontSize: 22 }}>arrow_back</span>
        </button>
        <div style={{ flex: 1, position: "relative" }}>
          <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "var(--text-muted)", display: "flex" }}>
            <SearchIcon size={16} strokeWidth={2} />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            placeholder="Tìm kiếm..."
            autoFocus
            style={{ width: "100%", height: 40, borderRadius: 20, border: "1.5px solid var(--accent-primary)", background: "var(--bg-surface)", padding: "0 36px 0 36px", fontSize: 14, color: "var(--text-primary)", outline: "none", fontFamily: "inherit" }}
          />
          {query && (
            <button onClick={() => setQuery("")} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", fontSize: 18, lineHeight: 1 }}>
              &times;
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden md:pt-[60px]">
        <DesktopSidebar />
        <main className="flex-1 overflow-y-auto w-full relative md:ml-[240px]" style={{ scrollbarWidth: "none" }}>
          <div style={{ maxWidth: 640, margin: "0 auto", padding: "24px 20px 120px" }}>
            <AnimatePresence mode="wait">
              {hasSearched ? (
                <motion.div key="results" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                  {isSearching ? (
                    <SearchSkeleton />
                  ) : isSearchError ? (
                    <ErrorState
                      variant="fetch"
                      title="Tìm kiếm thất bại"
                      description={searchError ?? "Không thể tìm kiếm lúc này. Vui lòng thử lại."}
                      onRetry={retrySearch}
                    />
                  ) : hasResults ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                      {/* Artists group */}
                      {searchResults.artists.length > 0 && (
                        <div>
                          <SectionTitle>Nghệ sĩ</SectionTitle>
                          <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 4, scrollbarWidth: "none" }}>
                            {searchResults.artists.map((artist) => (
                              <ArtistCard key={artist.id} artist={artist} onClick={() => handleArtistClick(artist)} />
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Genre matches */}
                      {searchResults.genres.length > 0 && (
                        <div>
                          <SectionTitle>Thể loại</SectionTitle>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                            {searchResults.genres.map((g) => (
                              <button
                                key={g}
                                onClick={() => setQuery(g)}
                                style={{ padding: "8px 18px", borderRadius: 9999, border: "1px solid rgba(201,147,90,0.3)", background: "rgba(201,147,90,0.08)", color: "#C9935A", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "background 0.15s" }}
                                onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(201,147,90,0.18)"; }}
                                onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(201,147,90,0.08)"; }}
                              >
                                {g}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Songs group */}
                      {searchResults.songs.length > 0 && (
                        <div>
                          <SectionTitle>Bài hát ({searchResults.songs.length})</SectionTitle>
                          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                            {searchResults.songs.map((song) => (
                              <SongRow key={song.id} song={song} onClick={() => handleSongClick(song)} />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div style={{ textAlign: "center", padding: "60px 20px" }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 48, color: "var(--text-muted)", fontVariationSettings: "'FILL' 0" }}>search_off</span>
                      <p style={{ color: "var(--text-secondary)", fontSize: 15, marginTop: 12 }}>
                        Không tìm thấy kết quả cho &quot;{query}&quot;
                      </p>
                      <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 6 }}>
                        Thử tìm bằng tên bài hát, nghệ sĩ hoặc thể loại
                      </p>
                    </div>
                  )}
                </motion.div>
              ) : (
                <motion.div key="explore" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {/* Recent searches */}
                  {recentQueries.length > 0 && (
                    <div style={{ marginBottom: 28 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                        <SectionTitle style={{ marginBottom: 0 }}>Tìm kiếm gần đây</SectionTitle>
                        <button onClick={clearRecent} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--accent-primary)", fontSize: 12, fontWeight: 500, fontFamily: "inherit", padding: "4px 8px" }}>
                          Xóa tất cả
                        </button>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                        {recentQueries.map((q) => (
                          <div
                            key={q}
                            onClick={() => setQuery(q)}
                            style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 12px", borderRadius: 12, cursor: "pointer", transition: "background 0.15s" }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-surface)"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: 18, color: "var(--text-muted)", fontVariationSettings: "'FILL' 0" }}>history</span>
                            <span style={{ flex: 1, fontSize: 14, color: "var(--text-primary)" }}>{q}</span>
                            <button
                              onClick={(e) => { e.stopPropagation(); removeRecent(q); }}
                              style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex", padding: 2 }}
                            >
                              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>close</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Genre pills */}
                  <div style={{ marginBottom: 28 }}>
                    <SectionTitle>Khám phá thể loại</SectionTitle>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {genres.map((g) => (
                        <button
                          key={g}
                          onClick={() => setQuery(g)}
                          style={{ padding: "8px 18px", borderRadius: 9999, border: "1px solid var(--border-subtle)", background: "var(--bg-surface)", color: "var(--text-primary)", fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "background 0.15s, border-color 0.15s", fontFamily: "inherit" }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-card)"; e.currentTarget.style.borderColor = "var(--accent-primary)"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = "var(--bg-surface)"; e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Trending */}
                  <div>
                    <SectionTitle>Xu hướng</SectionTitle>
                    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      {trending.map((song, i) => (
                        <SongRow key={song.id} song={song} rank={i + 1} onClick={() => handleSongClick(song)} />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
      <BottomNavBar />
      <FullPlayerModal song={playerSong} isOpen={!!playerSong} onClose={() => setPlayerSong(null)} source="search" />
    </div>
  );
}

// ── Search loading skeleton ─────────────────────────────────────────
function SearchSkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "8px 0" }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 12px" }}>
          <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(201,147,90,0.08)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%" }} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ height: 14, width: "60%", borderRadius: 6, background: "rgba(201,147,90,0.08)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%" }} />
            <div style={{ height: 11, width: "40%", borderRadius: 6, background: "rgba(201,147,90,0.06)", animation: "skeleton-shimmer 1.6s infinite", backgroundSize: "200% 100%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Shared sub-components ────────────────────────────────────────────

function SectionTitle({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <h2 style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em", ...style }}>
      {children}
    </h2>
  );
}

function ArtistCard({ artist, onClick }: { artist: Artist; onClick: () => void }) {
  const { isFollowing, toggleFollow } = useSocialStore();
  const followed = isFollowing(artist.username);

  return (
    <div
      onClick={onClick}
      style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, padding: "14px 18px", borderRadius: 16, background: "var(--bg-surface)", border: "1px solid var(--border-subtle)", cursor: "pointer", minWidth: 120, transition: "border-color 0.15s" }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent-primary)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
    >
      <div 
        style={{ 
          width: 56, 
          height: 56, 
          borderRadius: "50%", 
          background: `linear-gradient(135deg, ${artist.gradientFrom}, ${artist.gradientTo})`, 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center", 
          fontSize: 16, 
          fontWeight: 700, 
          color: "#FAF3EC",
          overflow: "hidden", // Prevents the image from spilling out
          position: "relative"
        }}
      >
        {artist.avatar ? (
          <img 
            src={artist.avatar} 
            alt={artist.name} 
            style={{ width: "100%", height: "100%", objectFit: "cover" }} 
          />
        ) : (
          artist.name.charAt(0).toUpperCase()
        )}
      </div>
      <div style={{ textAlign: "center" }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)", whiteSpace: "nowrap" }}>
          {artist.name}
          {artist.verified && (
            <span className="material-symbols-outlined" style={{ fontSize: 12, color: "#1DB954", marginLeft: 3, verticalAlign: "middle", fontVariationSettings: "'FILL' 1" }}>verified</span>
          )}
        </p>
        <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{formatLikes(artist.followers)} followers</p>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); toggleFollow(artist.username); }}
        style={{
          padding: "5px 14px",
          borderRadius: 9999,
          border: followed ? "1px solid var(--border-subtle)" : "1px solid rgba(201,147,90,0.4)",
          background: followed ? "transparent" : "rgba(201,147,90,0.12)",
          color: followed ? "var(--text-muted)" : "#C9935A",
          fontSize: 11,
          fontWeight: 600,
          cursor: "pointer",
          fontFamily: "inherit",
          transition: "all 0.15s",
        }}
      >
        {followed ? "Đã theo dõi" : "Theo dõi"}
      </button>
    </div>
  );
}

function SongRow({ song, onClick, rank }: { song: Song; onClick: () => void; rank?: number }) {
  return (
    <div
      onClick={onClick}
      style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 12px", borderRadius: 14, cursor: "pointer", transition: "background 0.15s" }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-surface)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
    >
      {rank != null && (
        <span style={{ width: 22, fontSize: 16, fontWeight: 700, color: rank <= 3 ? "#C9935A" : "var(--text-muted)", textAlign: "center", flexShrink: 0 }}>
          {rank}
        </span>
      )}
      <div style={{ width: 48, height: 48, borderRadius: 12, background: `linear-gradient(135deg, ${song.gradientFrom}, ${song.gradientTo})`, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span className="material-symbols-outlined" style={{ fontSize: 20, color: "rgba(250,243,236,0.7)", fontVariationSettings: "'FILL' 1" }}>music_note</span>
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{song.title}</p>
        <p style={{ fontSize: 12, color: "var(--text-secondary)", marginTop: 2 }}>{song.artist} · {song.genre}</p>
      </div>
      <span style={{ fontSize: 12, color: "var(--text-muted)", flexShrink: 0 }}>{formatLikes(song.likes)}</span>
    </div>
  );
}
