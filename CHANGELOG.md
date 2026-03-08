# Mutik — Development Changelog

> Tài liệu này ghi lại toàn bộ những gì đã được implement trong dự án Mutik từ đầu đến hiện tại, theo từng phase.

---

## Phase 0 — Project Bootstrap

**Mục tiêu**: Khởi tạo project và cấu hình nền tảng kỹ thuật.

### Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 + CSS custom properties
- **Component library**: shadcn/ui
- **Animation**: Framer Motion
- **State management**: Zustand
- **Testing**: Vitest
- **Auth (future)**: NextAuth.js
- **DB (future)**: MongoDB + Mongoose
- **Fonts**: DM Sans (sans-serif) + Playfair Display (display)

### Theming
- Dual theme: **Vanilla Latte** (light) / **Velvet Mocha** (dark)
- CSS variables: `--bg-primary`, `--accent-primary`, `--text-primary`, v.v.
- `ThemeProvider` (next-themes) với default dark mode

### Layout Shell
- `app/layout.tsx` — root layout với font injection và `ThemeProvider`
- `components/providers/client-providers.tsx` — wrapper cho global client components
- `components/providers/theme-provider.tsx` — next-themes ThemeProvider wrapper
- `components/providers/playback-bridge.tsx` — controller→store subscription bridge
- `components/layout/desktop-header.tsx` — header cố định cho desktop (CSS Grid 3-col)
- `components/layout/desktop-sidebar.tsx` — sidebar 240px bên trái
- `components/layout/bottom-nav-bar.tsx` — bottom navigation cho mobile
- `components/layout/top-nav-bar.tsx` — top tab bar (For You / Following) trên mobile
- `components/icons/index.tsx` — tập hợp icon SVG dùng chung

### Environment Configuration
- `.env.local` — cấu hình đầy đủ cho tất cả providers, mock mode, playback behavior

---

## Phase 1 — UI Foundation & Onboarding

**Mục tiêu**: Dựng UI core và luồng onboarding.

### Onboarding Modal
- **File**: `features/onboarding/components/onboarding-modal.tsx`
- Cho phép chọn **Tâm trạng** (mood) và **Thể loại** (genre) yêu thích, tối đa 3 mỗi loại
- Dùng `TagSelector` component với animation
- Tích hợp `useAsync` hook → loading/error/retry states tự động
- Hiển thị `ErrorState` compact khi lưu thất bại, có nút retry
- Gọi `saveUserPreferences()` qua service layer khi hoàn tất
- Lưu lựa chọn vào `usePreferencesStore` để feed dùng ngay

### TagSelector Component
- **File**: `components/ui/tag-selector.tsx`
- Reusable multi-select tag component
- Hỗ trợ `maxSelect`, inline style để tránh CSS cascade conflict với Tailwind v4

### Authentication Flow
- **Files**: `app/login/page.tsx`, `app/register/page.tsx`
- UI đăng nhập / đăng ký với mock data (2 tài khoản demo)
- `features/auth/types.ts`, `features/auth/constants.ts`, `features/auth/components/`
- Zustand store: `stores/auth.ts` với `login`, `register`, `logout`
- API route stubs: `app/api/auth/login/route.ts`, `app/api/auth/register/route.ts`
- NextAuth route: `app/api/auth/[...nextauth]/route.ts` (stub)
- Service: `services/api/auth.service.ts` — mock login/register/logout/getMe với envelope

---

## Phase 2 — Feed Core

**Mục tiêu**: Feed nhạc dọc kiểu TikTok, swipe/scroll để chuyển bài.

### SwipeFeed
- **File**: `features/feed/components/swipe-feed.tsx`
- Vertical swipe feed với Framer Motion `AnimatePresence`
- Hỗ trợ **drag** (touch), **mouse wheel scroll** (throttled với `wheelLock` ref + setTimeout 650ms)
- Progress dots bên trái hiển thị vị trí trong danh sách
- Swipe hint animation cho lần đầu dùng
- **Pagination / infinite scroll**: load theo batch 6 bài, tự append khi còn 2 bài trước cuối
- Loading spinner khi đang tải thêm + "Đã hết bài hát" khi hết

### SwipeCard
- **File**: `features/feed/components/swipe-card.tsx`
- Card phát nhạc đơn lẻ với gradient background theo màu bài hát
- Auto-play snippet khi card active (qua `useAudioPlayer` hook)
- Progress bar interactive: hover → hiện thumb tròn, drag để seek
- Vùng tap để play/pause
- Tích hợp `usePlayerStore` qua selectors (tránh re-render loop)

### MusicInfo
- **File**: `features/feed/components/music-info.tsx`
- Hiển thị: username, caption, genre pill, nút "Nghe full"
- Marquee scrolling tên bài hát (nhanh khi đang phát, chậm khi pause)
- Nút **"Nghe full"** mở `FullPlayerModal`

### ActionColumn
- **File**: `features/feed/components/action-column.tsx`
- Cột action bên phải: Like ❤️, Comment 💬, Save 🔖, Share 📤, Spotify link
- Tích hợp `useLibraryStore` → like/save phản ánh real-time
- Tích hợp `useToastStore` → toast feedback cho mỗi action

### CommentsDrawer
- **File**: `features/feed/components/comments-drawer.tsx`
- Bottom sheet slide-up với Framer Motion
- Mock comments data, input để post comment

### ShareModal
- **File**: `features/feed/components/share-modal.tsx`
- Bottom sheet với grid share options (copy link, mạng xã hội mock)
- Clipboard integration cho "Copy link"

### FullPlayerModal
- **File**: `features/feed/components/full-player-modal.tsx`
- Full player UI dạng bottom sheet
- Gradient disc animation (quay khi đang phát)
- Progress bar với thumb draggable
- Controls: shuffle, prev, play/pause, next, repeat
- Like button, snippet info chip, Spotify deep-link
- Tích hợp PlaybackController cho snippet→full transition

---

## Phase 3 — Playback Architecture

**Mục tiêu**: Kiến trúc playback chuyên nghiệp, tách biệt engine/controller/store.

### PlaybackController (Singleton)
- **File**: `services/playback-controller.ts`
- Single source of truth cho audio state
- Architecture: `Component → useAudioPlayer() → PlaybackController → PlaybackEngine`
- Subscriber pattern: progress/status/songChange callbacks
- Methods: `load()`, `play()`, `pause()`, `togglePlay()`, `seek()`, `stop()`, `transitionToFull()`
- Snippet boundary enforcement: tự loop khi hết snippet
- Mode transition: snippet→full với preserve playback position proportionally
- Engine-agnostic: chỉ cần flip `ACTIVE_ENGINE` constant

### PlaybackEngine Abstraction
- **File**: `services/engines/types.ts`
- Interface `PlaybackEngine`: `load()`, `play()`, `pause()`, `seekTo()`, `stop()`, `destroy()`
- Interface `PlaybackEngineDelegate`: callback events (ready, timeUpdate, ended, buffering, error)
- Interface `EngineLoadConfig`: `src`, `startTimeMs`, `durationMs`

### MockPlaybackEngine
- **File**: `services/engines/mock-engine.ts`
- Timer-driven playback simulation (100ms tick interval)
- Fires `onEngineTimeUpdate` mỗi tick, `onEngineEnded` khi done
- Simulated 80ms ready delay
- Không cần audio file thật — dùng cho development/demo

### HtmlAudioPlaybackEngine
- **File**: `services/engines/html-audio-engine.ts`
- Real `HTMLAudioElement` engine với full event wiring
- Handles: `loadedmetadata`, `canplay`, `timeupdate`, `ended`, `waiting`, `error`
- Elapsed time là `(audio.currentTime − startTimeSec)` → luôn 0-based
- Handles autoplay blocking (`NotAllowedError`)
- Proper teardown: `audio.src = ""` + `audio.load()` để release network

### PlaybackBridge Component
- **File**: `components/providers/playback-bridge.tsx`
- Single subscription giữa PlaybackController và Zustand store
- Mounted once inside `ClientProviders`, never unmounts
- Giải quyết race condition khi multiple component mount/unmount

### useAudioPlayer Hook
- **File**: `hooks/use-audio-player.ts`
- Pure action hook — returns stable functions (memoized via `useCallback`)
- Methods: `playSong()`, `pauseSong()`, `resumeSong()`, `toggleSong()`, `seekTo()`, `stopSong()`, `openFull()`
- Không quản lý subscriptions — delegate cho `PlaybackBridge`

### Playback Resolution
- **File**: `services/providers/resolve-playback.ts`
- Strategy chain: `in_app_full` → `in_app_snippet` → `external_link` → `unavailable`
- Configurable priority via `prefer` parameter
- Helper functions: `canPlayInApp()`, `hasExternalLink()`
- Resolution rules per provider (Spotify, Audius, SoundCloud, Last.fm, Apple Music)

---

## Phase 4 — Global State & Stores

**Mục tiêu**: Kết nối state toàn app, mini player global.

### Zustand Stores

| Store | File | Mô tả |
|---|---|---|
| `usePlayerStore` | `stores/player.ts` | Reactive playback state (currentSong, isPlaying, progress, status, mode, source, durationMs, currentTimeMs, feedCardVisible). Bridge actions `_setSong` và `_setPlaybackState` chỉ được gọi bởi PlaybackBridge |
| `useFeedStore` | `stores/feed.ts` | Loại feed đang active (forYou / following) |
| `useSocialStore` | `stores/social.ts` | Danh sách đang follow (Set\<username\>) |
| `useLibraryStore` | `stores/library.ts` | liked/saved/recent song IDs, pre-seeded mock data |
| `useAuthStore` | `stores/auth.ts` | User session, login/register/logout |
| `useToastStore` | `stores/toast.ts` | Toast notification queue với auto-dismiss |
| `usePreferencesStore` | `stores/preferences.ts` | Kết quả onboarding (moods, genres, onboardingCompleted) |
| `useSearchStore` | `stores/search.ts` | Recent search queries (max 8) |
| `useMutationStore` | `stores/mutation.ts` | Tracks in-flight async mutations per entity+action. Dedup guard (`_start`/`_end`) + `isPending` cho UI |

### MiniPlayer
- **File**: `components/layout/mini-player.tsx`
- Persistent mini player xuất hiện ở bottom khi có bài đang phát
- Hiển thị: spinning disc, title, artist, progress bar, play/pause button
- Ẩn khi `feedCardVisible = true` (tránh duplicate UI)
- Animated với Framer Motion slide-up

### Toast System
- **File**: `components/ui/toast.tsx` + `stores/toast.ts`
- Global toast container, animated với Framer Motion
- 3 loại: `success`, `error`, `info`
- Auto-dismiss sau 2.8s, click để dismiss sớm

---

## Phase 5 — Action Orchestration & Optimistic Updates

**Mục tiêu**: Centralized actions với optimistic UI, dedup, và rollback.

### Action Orchestration Layer
- **File**: `services/actions.ts`
- 3 centralized actions: `toggleLikeSong()`, `toggleSaveSong()`, `toggleFollowArtist()`
- **Mutation lifecycle** (7 bước):
  1. **Dedup guard** — bail nếu cùng entity+action đang in-flight
  2. **Snapshot** — capture pre-mutation state cho rollback
  3. **Optimistic** — toggle store ngay lập tức (instant UI feedback)
  4. **Toast** — show success toast
  5. **API call** — fire backend request
  6. **On failure** — compare current state vs snapshot, rollback chỉ khi optimistic flip vẫn còn
  7. **Finally** — always clear pending flag
- Components gọi actions thay vì trực tiếp stores

### MutationStore
- **File**: `stores/mutation.ts`
- Track in-flight mutations via `Set<string>` keys (format: `action:entityId`)
- `_start(key)` → returns false nếu already in-flight (dedup)
- `_end(key)` → clear pending flag
- `isPending(key)` → cho UI disable buttons/show spinners

---

## Phase 6 — Additional Pages

**Mục tiêu**: Hoàn thiện các trang phụ của app.

### Search Page
- **File**: `app/search/page.tsx`
- Custom header với search bar duy nhất (không dùng DesktopHeader để tránh duplicate)
- **Grouped results**: Songs / Artists / Genres trong 3 section riêng biệt
- **Recent searches**: lưu 8 query gần nhất, có xóa từng item hoặc "Xóa tất cả"
- Artist cards có inline follow/unfollow
- Trending songs có ranking số (1-4 gold)
- Click song → mở `FullPlayerModal`
- Skeleton loading khi đang tìm kiếm
- Empty state rõ ràng
- Escape key → về trang chủ

### Profile Page
- **File**: `app/profile/page.tsx`
- 3 tabs: **Đã lưu**, **Đã thích**, **Gần đây** — dùng dữ liệu thực từ `useLibraryStore`
- Following artists row (từ `useSocialStore`)
- Stats: đang theo dõi, người theo dõi, tổng thích (live)
- Click card → mở `FullPlayerModal`
- Empty state cho mỗi tab

### Edit Profile Modal
- **File**: `features/profile/components/edit-profile-modal.tsx`
- Form chỉnh sửa: display name, bio, avatar (mock)

### Settings Page
- **File**: `app/settings/page.tsx`
- Sections: Tài khoản, Tùy chọn (ThemeToggle), Kết nối Spotify (mock), Giới thiệu
- Nút Đăng xuất → `useAuthStore.logout()`

### Inbox Page
- **File**: `app/inbox/page.tsx`
- Mock notifications chia "Mới" / "Trước đó"
- Icon + màu theo loại notification (like, comment, follow, v.v.)

### Upload Page
- **File**: `app/upload/page.tsx`
- Form upload: file input (mock), title, artist, caption, genre selector
- Loading → success state animation

---

## Phase 7 — Data Architecture & Multi-Provider

**Mục tiêu**: Tách mock data rõ ràng, chuẩn bị API layer, kiến trúc multi-provider.

### Multi-Provider Architecture

**5 providers được hỗ trợ:**

| Provider | Search | Full Stream | Preview | Enrichment | Deep-link |
|---|---|---|---|---|---|
| **Spotify** | ✅ | ❌* | ✅ | ❌ | ✅ |
| **Audius** | ✅ | ✅ | ✅ | ❌ | ✅ |
| **SoundCloud** | ✅ | ❌* | ✅ | ❌ | ✅ |
| **Last.fm** | ✅ | ❌ | ❌ | ✅ | ✅ |
| **Apple Music** | ✅ | ❌* | ✅ | ❌ | ✅ |

*\* Full streaming may become available with premium/partner APIs.*

### Provider Types
- **File**: `types/provider.ts`
- `MusicProvider` — union type cho 5 providers
- `ProviderRef` — typed reference (provider + id)
- `ProviderCapabilities` — feature matrix per provider
- `ProviderConfig` — runtime config (enabled, label, color, apiBaseUrl, clientId)
- `PlaybackResolution` — discriminated union: `in_app_full | in_app_snippet | external_link | unavailable`
- Helper: `buildExternalUrl()`, `getProviderLabel()`

### Provider DTOs
- **File**: `types/provider-dtos.ts`
- Raw API response shapes cho tất cả providers:
  - **Spotify**: `SpotifyTrackDTO`, `SpotifyArtistDTO`, `SpotifyAlbumDTO`, `SpotifySearchResponseDTO`
  - **Audius**: `AudiusTrackDTO`, `AudiusUserDTO`, `AudiusSearchResponseDTO`
  - **SoundCloud**: `SoundCloudTrackDTO`, `SoundCloudUserDTO`, `SoundCloudSearchResponseDTO`
  - **Last.fm**: `LastfmTrackDTO`, `LastfmArtistDTO`, `LastfmSearchResponseDTO`
  - **Apple Music**: `AppleMusicTrackDTO`, `AppleMusicArtistDTO`, `AppleMusicSearchResponseDTO`

### Provider Configuration
- **File**: `services/config.ts`
- `PROVIDER_CONFIGS` — full config cho mỗi provider (color, capabilities, apiBaseUrl)
- Helpers: `getEnabledProviders()`, `getSearchProviderOrder()`, `getEnrichmentProviderOrder()`
- Tất cả đọc từ `process.env.NEXT_PUBLIC_*` — configurable tại build time

### Mock Data

| File | Nội dung |
|---|---|
| `data/mockSongs.ts` | 15 bài hát với đầy đủ fields |
| `data/mockArtists.ts` | 8 nghệ sĩ với gradient, bio, followers |

**Mỗi Song có**: `id`, `title`, `artist`, `artistId`, `album`, `provider`, `providerId`, `providerIds`, `externalUrl`, `duration`, `snippetStart`, `snippetEnd`, `previewUrl`, `fullUrl`, `spotifyId`, `hasPreview`, `hasFullTrack`, `waveform[]`, `gradientFrom/Via/To`, `likes`, `comments`, `saves`, `shares`, `plays`, `username`, `userAvatar`, `caption`, `genre`, `moods[]`

### Domain Types

| File | Nội dung |
|---|---|
| `types/song.ts` | Interface `Song` với audio contract + provider fields |
| `types/artist.ts` | Interface `Artist` |
| `types/comment.ts` | Interface `Comment` (tách từ features/feed) |
| `types/user.ts` | Interface `User`, `AuthState`, `LoginCredentials`, `RegisterCredentials`, `AuthResponse` |
| `types/feed-item.ts` | `FeedItem`, `FeedResponse`, `FeedType` |
| `types/search.ts` | `SearchResult`, `SearchQuery` |
| `types/playback.ts` | `PlaybackMode`, `PlaybackSource`, `PlaybackStatus`, `PlaybackEngineType`, `PlaybackContext`, `PlaybackProgress`, `AudioAvailability`, `PlaybackQueue`, `QueueEntry` |
| `types/provider.ts` | `MusicProvider`, `ProviderRef`, `ProviderCapabilities`, `ProviderConfig`, `PlaybackResolution` |
| `types/provider-dtos.ts` | Raw DTOs cho 5 providers (Spotify, Audius, SoundCloud, Last.fm, Apple Music) |
| `types/contracts.ts` | API contracts đầy đủ (xem bên dưới) |
| `types/index.ts` | Barrel export cho tất cả types |

### API Contracts (LOCKED)
- **File**: `types/contracts.ts` (336 dòng)
- **Envelope**: `ApiEnvelope<T>`, `PaginationMeta`, `ApiError`
- **Auth**: `LoginRequest/Response`, `RegisterRequest/Response`, `GetMeResponse`, `RefreshTokenRequest/Response`
- **Feed**: `FeedItemContract`, `GetFeedRequest/Response`
- **Song Interactions**: `ToggleLikeRequest/Response`, `ToggleSaveRequest/Response`, `GetSongResponse`, `ShareSongRequest/Response`
- **Search**: `SearchRequest`, `SearchResponse`
- **Profile**: `GetProfileResponse`, `UpdateProfileRequest/Response`
- **Library**: `GetLibraryResponse`
- **Preferences**: `SavePreferencesRequest/Response`
- **Social**: `FollowArtistRequest/Response`
- **Recommendation**: `GetRecommendationsRequest/Response`
- **Playback**: `PlaybackState`, `PlaybackTrack`, `QueueItem`
- **Legacy aliases**: backward compat types

### Services API Layer

```
services/
├── config.ts                    ← Provider configs + env vars
├── actions.ts                   ← Action orchestration (like/save/follow)
├── playback-controller.ts       ← Singleton playback controller
├── auth.ts                      ← Legacy auth stub
├── search.ts                    ← Legacy search re-export
├── user.ts                      ← Legacy user re-export
├── spotify.ts                   ← Spotify integration stub
├── engines/
│   ├── types.ts                 ← PlaybackEngine + Delegate interfaces
│   ├── index.ts                 ← Engine barrel export
│   ├── mock-engine.ts           ← Timer-driven simulation
│   └── html-audio-engine.ts     ← Real HTMLAudioElement engine
├── providers/
│   ├── index.ts                 ← Provider barrel export
│   └── resolve-playback.ts      ← Playback resolution strategy chain
└── api/
    ├── client.ts                ← ApiClient class (commented), stub export
    ├── envelope.ts              ← wrapOk/wrapPaginated/wrapError/unwrap/unwrapPaginated
    ├── auth.service.ts          ← login/register/logout/getMe (mock + real stubs)
    ├── feed.service.ts          ← getForYouFeed(), getFollowingFeed()
    ├── song.service.ts          ← getFullSong(), likeSong(), unlikeSong(), saveSong(), unsaveSong()
    ├── search.service.ts        ← searchAll(), searchSongs(), getGenreTags(), getTrendingSongs()
    ├── profile.service.ts       ← getUserProfile(), getLibrary(), followArtist(), unfollowArtist()
    ├── user.service.ts          ← saveUserPreferences()
    └── recommendation.service.ts← getRecommendations() với 5 scoring rules
```

### Envelope Pattern
- **File**: `services/api/envelope.ts`
- Tất cả mock services trả về `ApiEnvelope<T>` giống hệt real backend sẽ trả
- `wrapOk(data)` — success envelope
- `wrapPaginated(data, pagination)` — paginated envelope
- `wrapError(data, error)` — error envelope với `code`, `message`, `retryable`, `retryAfterMs`
- `unwrap(envelope)` — extract `.data`, throw on `.error`
- `unwrapPaginated(envelope)` — extract `.data` + `.pagination`

**Pattern**: mỗi service có stub thật bị comment → chỉ cần uncomment + set `USE_MOCK_DATA = false` để chuyển sang API thật.

---

## Phase 8 — Recommendation & Personalization

**Mục tiêu**: Onboarding thực sự ảnh hưởng đến feed.

### Onboarding → Feed Pipeline
1. User chọn mood/genre trong `OnboardingModal`
2. Kết quả lưu vào `usePreferencesStore` (persist trong session)
3. `SwipeFeed` đọc `selectedMoods`, `selectedGenres` từ store
4. `scoreSong()` tính điểm: genre match +2, mood match +1.5, jitter +0.3
5. Feed For You sort theo điểm → bài phù hợp xuất hiện đầu tiên

### Mock Recommendation Rules
- Bài hát trùng genre với user preference: **+2 điểm**
- Bài hát có mood khớp: **+1.5 điểm** (any-match, không additive)
- Bài hát từ artist đang follow: **+1 điểm**
- Bài đã nghe gần đây: **-0.5 điểm** (giảm lặp)
- Random jitter: **+0–0.5** (freshness)

---

## Phase 9 — Hooks & Error Handling

**Mục tiêu**: Reusable hooks, error states, better DX.

### useAsync Hook
- **File**: `hooks/use-async.ts`
- Generic async operation hook với full state machine: `idle → loading → success | error`
- Returns: `data`, `isLoading`, `isError`, `isSuccess`, `isIdle`, `error`, `execute()`, `retry()`, `reset()`
- Typed args forwarding — `execute(query)` tự suy kiểu từ async function
- Safe: tracks `mountedRef`, không setState sau unmount
- Stable refs cho `asyncFn` và `onError` — không gây re-render

### useMounted Hook
- **File**: `hooks/use-mounted.ts`
- Simple hook kiểm tra component đã mount chưa (hydration safety)

### ErrorState Component
- **File**: `components/ui/error-state.tsx`
- 5 variants: `fetch`, `offline`, `auth`, `audio`, `generic`
- Mỗi variant có icon (Material Symbols), title, description riêng
- 2 modes: **compact** (inline banner) và **full** (centered card)
- Animated với Framer Motion
- Auth variant có thêm nút "Đăng nhập lại"
- `onRetry` callback cho retry button

---

## Phase 10 — Testing

**Mục tiêu**: Unit tests cho business logic quan trọng.

### Test Infrastructure
- **Framework**: Vitest (cấu hình tại `vitest.config.ts`)
- **Test helper**: `__tests__/helpers/make-song.ts` — factory function tạo `Song` object với defaults

### Test Suites

| Test File | Mô tả | Số test cases |
|---|---|---|
| `__tests__/services/actions.test.ts` | Optimistic updates, rollback on failure, toast feedback, idempotency cho like/save | 12 tests |
| `__tests__/services/playback-controller.test.ts` | PlaybackController lifecycle, load/play/pause/seek/stop, snippet boundary, mode transition | ~20 tests |
| `__tests__/services/recommendation-scoring.test.ts` | Scoring rules (genre +2, mood +1.5, follow +1, recent -0.5), combined scoring, limit, edge cases | 10 tests |

### Coverage
- **Actions**: optimistic like/unlike/save/unsave, rollback trên API failure, success/error toasts, double-toggle idempotency
- **Playback**: controller lifecycle, engine delegation, subscriber callbacks, snippet boundary enforcement
- **Recommendation**: individual scoring factors, combined ranking, limit parameter, empty catalog, no preferences, multiple mood matches

---

## Phase 11 — Polish & Bug Fixes

**Mục tiêu**: Fix lỗi UI, cải thiện UX.

### Các lỗi đã fix

| Lỗi | Nguyên nhân | Fix |
|---|---|---|
| Tailwind unstyled tags | CSS cascade layers: `* { margin:0; padding:0 }` unlayered override Tailwind utilities | Chuyển vào `@layer base`, dùng inline style cho critical elements |
| Dark mode icon broken | Deprecated Tailwind v4 utilities (`text-opacity-0`, `translate-y-4`) | Rewrite với Material Symbols + inline style transitions |
| Search bar + player lệch | Header flex vs main justify-center không cùng trục | Restructure header với CSS Grid 3-col (`1fr | maxW | 1fr`), logo column = 240px |
| Mouse scroll không hoạt động | SwipeFeed thiếu `onWheel` handler | Thêm throttled wheel handler (`wheelLock` ref + setTimeout 650ms) |
| `Maximum update depth exceeded` | `setProgress` gọi trong `useEffect` dependency loop vì `usePlayerStore()` không dùng selector | Chuyển sang selector-based: `usePlayerStore(s => s.play)` |
| `Cannot update MiniPlayer while rendering SwipeCard` | `globalPlay()` gọi bên trong `setIsPlaying` updater (render phase) | Tách: tính `next = !isPlaying` → `setIsPlaying(next)` → gọi `globalPlay/Pause` sau |
| Duplicate search bar | SearchPage render cả DesktopHeader (có search) lẫn search input riêng | Thay DesktopHeader bằng custom header chỉ cho /search |
| Cannot go back từ search | `router.back()` fail khi không có history | Đổi sang `router.push("/")` + Escape key handler |
| Subscription race condition | Multiple `useAudioPlayer()` instances cạnh tranh single subscriber slot | Tách ra `PlaybackBridge` component — 1 subscription duy nhất, never unmounts |

### UX Improvements
- Progress bar: hover → thumb tròn 16px, drag-to-seek với vùng hit 24px
- Marquee tên bài: luôn cuộn, tốc độ tùy trạng thái phát
- ThemeToggle: rewrite với Material Symbols `dark_mode`/`light_mode`
- Following tab empty state: danh sách suggested artists để follow ngay
- MiniPlayer ẩn khi feed card đang visible (tránh duplicate playback UI)

---

## Skeleton & Loading States

- **File**: `components/ui/skeleton.tsx`
- `Skeleton` — base shimmer component
- `SongCardSkeleton` — thumbnail + 2 dòng text
- `FeedSkeleton` — disc + title/artist
- `ProfileSkeleton` — avatar + stats
- `@keyframes skeleton-shimmer` trong `globals.css`
- `@keyframes spin` cho loading spinner

---

## Cấu trúc thư mục hiện tại

```
mutik/
├── app/
│   ├── page.tsx                 ← Home / Feed
│   ├── layout.tsx               ← Root layout
│   ├── globals.css              ← Global styles + animations
│   ├── favicon.ico
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── search/page.tsx
│   ├── profile/page.tsx
│   ├── settings/page.tsx
│   ├── inbox/page.tsx
│   ├── upload/page.tsx
│   └── api/
│       └── auth/
│           ├── login/route.ts
│           ├── register/route.ts
│           └── [...nextauth]/route.ts
├── components/
│   ├── icons/index.tsx
│   ├── layout/
│   │   ├── desktop-header.tsx
│   │   ├── desktop-sidebar.tsx
│   │   ├── bottom-nav-bar.tsx
│   │   ├── top-nav-bar.tsx
│   │   └── mini-player.tsx
│   ├── providers/
│   │   ├── client-providers.tsx
│   │   ├── theme-provider.tsx
│   │   └── playback-bridge.tsx  ← Controller→Store bridge
│   └── ui/
│       ├── avatar.tsx
│       ├── button.tsx
│       ├── error-state.tsx      ← Multi-variant error UI
│       ├── skeleton.tsx
│       ├── tag-selector.tsx
│       ├── theme-toggle.tsx
│       └── toast.tsx
├── features/
│   ├── auth/
│   │   ├── types.ts
│   │   ├── constants.ts
│   │   └── components/
│   │       ├── auth-input.tsx
│   │       └── login-modal.tsx
│   ├── feed/
│   │   ├── types.ts
│   │   ├── constants.ts
│   │   └── components/
│   │       ├── action-column.tsx
│   │       ├── comments-drawer.tsx
│   │       ├── full-player-modal.tsx
│   │       ├── music-info.tsx
│   │       ├── share-modal.tsx
│   │       ├── swipe-card.tsx
│   │       └── swipe-feed.tsx
│   ├── onboarding/
│   │   ├── types.ts
│   │   ├── constants.ts
│   │   └── components/onboarding-modal.tsx
│   └── profile/
│       └── components/edit-profile-modal.tsx
├── data/
│   ├── mockSongs.ts             ← 15 bài hát
│   └── mockArtists.ts           ← 8 nghệ sĩ
├── services/
│   ├── config.ts                ← Provider configs + env vars
│   ├── actions.ts               ← Action orchestration
│   ├── playback-controller.ts   ← Singleton controller
│   ├── auth.ts
│   ├── search.ts
│   ├── user.ts
│   ├── spotify.ts
│   ├── engines/
│   │   ├── types.ts             ← Engine interfaces
│   │   ├── index.ts
│   │   ├── mock-engine.ts       ← Timer simulation
│   │   └── html-audio-engine.ts ← Real HTMLAudioElement
│   ├── providers/
│   │   ├── index.ts
│   │   └── resolve-playback.ts  ← Strategy chain
│   └── api/
│       ├── client.ts            ← ApiClient (stub)
│       ├── envelope.ts          ← Envelope helpers
│       ├── auth.service.ts
│       ├── feed.service.ts
│       ├── song.service.ts
│       ├── search.service.ts
│       ├── profile.service.ts
│       ├── user.service.ts
│       └── recommendation.service.ts
├── stores/
│   ├── auth.ts
│   ├── feed.ts
│   ├── library.ts
│   ├── mutation.ts              ← Dedup guard
│   ├── player.ts
│   ├── preferences.ts
│   ├── search.ts
│   ├── social.ts
│   └── toast.ts
├── types/
│   ├── index.ts                 ← Barrel export
│   ├── artist.ts
│   ├── comment.ts
│   ├── contracts.ts             ← Locked API contracts
│   ├── feed-item.ts
│   ├── playback.ts              ← Playback domain types
│   ├── provider.ts              ← Provider architecture
│   ├── provider-dtos.ts         ← Raw API DTOs (5 providers)
│   ├── search.ts
│   ├── song.ts
│   └── user.ts
├── hooks/
│   ├── use-async.ts             ← Generic async hook
│   ├── use-audio-player.ts      ← Playback action hook
│   └── use-mounted.ts
├── lib/
│   ├── format.ts
│   └── utils.ts
├── constants/
│   └── nav.ts
├── __tests__/
│   ├── helpers/
│   │   └── make-song.ts         ← Test factory
│   └── services/
│       ├── actions.test.ts
│       ├── playback-controller.test.ts
│       └── recommendation-scoring.test.ts
├── docs/
│   ├── 01-Project-Phases.md
│   ├── 02-Architecture.md
│   └── 03-Testing-Strategy.md
└── public/
    ├── file.svg
    ├── globe.svg
    ├── next.svg
    ├── vercel.svg
    └── window.svg
```

---

## Checklist Phase tiếp theo (Backend Handoff)

- [ ] Set `NEXT_PUBLIC_API_BASE_URL` trong `.env.local`
- [ ] Uncomment `ApiClient` trong `services/api/client.ts`
- [ ] Set `USE_MOCK_DATA = false` trong `services/config.ts`
- [ ] Uncomment real API call trong từng service file
- [ ] Persist `useLibraryStore` lên backend qua `song.service.ts`
- [ ] Persist `usePreferencesStore` lên backend qua `user.service.ts`
- [ ] Set `ACTIVE_ENGINE = "html-audio"` trong `playback-controller.ts`
- [ ] Implement real audio playback với `previewUrl` / `fullUrl`
- [ ] Implement JWT auth thay mock session
- [ ] Enable providers trong `.env.local` (Spotify, Audius, v.v.)
- [ ] Implement provider normalizers (DTO → canonical Song/Artist)
- [ ] Thêm pagination cursor cho feed API
- [ ] Thêm error boundary và error states cho từng page
- [ ] Implement optimistic updates cho like/save/follow (đã có architecture)
- [ ] Implement Media Session API cho background playback
