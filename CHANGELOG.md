# Mutik — Development Changelog

> Tài liệu này ghi lại toàn bộ những gì đã được implement trong dự án Mutik từ đầu đến hiện tại, theo từng phase.

---

## Phase 0 — Project Bootstrap

**Mục tiêu**: Khởi tạo project và cấu hình nền tảng kỹ thuật.

### Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 + CSS custom properties
- **Component library**: shadcn/ui
- **Animation**: Framer Motion
- **State management**: Zustand
- **Fonts**: DM Sans (sans-serif) + Playfair Display (display)

### Theming
- Dual theme: **Vanilla Latte** (light) / **Velvet Mocha** (dark)
- CSS variables: `--bg-primary`, `--accent-primary`, `--text-primary`, v.v.
- `ThemeProvider` (next-themes) với default dark mode

### Layout shell
- `app/layout.tsx` — root layout với font injection và `ThemeProvider`
- `components/providers/client-providers.tsx` — wrapper cho global client components
- `components/layout/desktop-header.tsx` — header cố định cho desktop
- `components/layout/desktop-sidebar.tsx` — sidebar 240px bên trái
- `components/layout/bottom-nav-bar.tsx` — bottom navigation cho mobile
- `components/layout/top-nav-bar.tsx` — top tab bar (For You / Following) trên mobile
- `components/icons/index.tsx` — tập hợp icon SVG dùng chung

---

## Phase 1 — UI Foundation & Onboarding

**Mục tiêu**: Dựng UI core và luồng onboarding.

### Onboarding Modal
- **File**: `features/onboarding/components/onboarding-modal.tsx`
- Cho phép chọn **Tâm trạng** (mood) và **Thể loại** (genre) yêu thích, tối đa 3 mỗi loại
- Dùng `TagSelector` component với animation
- Gọi `saveUserPreferences()` (mock service) khi hoàn tất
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
- Mock service: `services/auth.ts` (API stubs commented out)
- API route: `app/api/auth/login/route.ts` (stub)

---

## Phase 2 — Feed Core

**Mục tiêu**: Feed nhạc dọc kiểu TikTok, swipe/scroll để chuyển bài.

### SwipeFeed
- **File**: `features/feed/components/swipe-feed.tsx`
- Vertical swipe feed với Framer Motion `AnimatePresence`
- Hỗ trợ **drag** (touch), **mouse wheel scroll** (throttled)
- Progress dots bên trái hiển thị vị trí trong danh sách
- Swipe hint animation cho lần đầu dùng
- **Pagination / infinite scroll**: load theo batch 6 bài, tự append khi còn 2 bài trước cuối
- Loading spinner khi đang tải thêm + "Đã hết bài hát" khi hết

### SwipeCard
- **File**: `features/feed/components/swipe-card.tsx`
- Card phát nhạc đơn lẻ với gradient background theo màu bài hát
- Auto-play snippet khi card active
- Progress bar interactive: hover → hiện thumb tròn, drag để seek
- Vùng tap để play/pause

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
- Simulated playback timer

---

## Phase 3 — Global State & Player

**Mục tiêu**: Kết nối state toàn app, mini player global.

### Zustand Stores

| Store | File | Mô tả |
|---|---|---|
| `usePlayerStore` | `stores/player.ts` | Trạng thái phát nhạc toàn cục (currentSong, isPlaying, progress) |
| `useFeedStore` | `stores/feed.ts` | Loại feed đang active (forYou / following) |
| `useSocialStore` | `stores/social.ts` | Danh sách đang follow (Set<username>) |
| `useLibraryStore` | `stores/library.ts` | liked/saved/recent song IDs, pre-seeded mock data |
| `useAuthStore` | `stores/auth.ts` | User session, login/register/logout |
| `useToastStore` | `stores/toast.ts` | Toast notification queue với auto-dismiss |
| `usePreferencesStore` | `stores/preferences.ts` | Kết quả onboarding (moods, genres, onboardingCompleted) |
| `useSearchStore` | `stores/search.ts` | Recent search queries (max 8) |

### MiniPlayer
- **File**: `components/layout/mini-player.tsx`
- Persistent mini player xuất hiện ở bottom khi có bài đang phát
- Hiển thị: spinning disc, title, artist, progress bar, play/pause button
- Animated với Framer Motion slide-up

### Toast System
- **File**: `components/ui/toast.tsx` + `stores/toast.ts`
- Global toast container, animated với Framer Motion
- 3 loại: `success`, `error`, `info`
- Auto-dismiss sau 2.8s, click để dismiss sớm

---

## Phase 4 — Additional Pages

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

## Phase 5 — Data Architecture

**Mục tiêu**: Tách mock data rõ ràng, chuẩn bị API layer.

### Mock Data

| File | Nội dung |
|---|---|
| `data/mockSongs.ts` | 15 bài hát với đầy đủ fields |
| `data/mockArtists.ts` | 8 nghệ sĩ với gradient, bio, followers |

**Mỗi Song có**: `id`, `title`, `artist`, `artistId`, `album`, `duration`, `snippetStart`, `snippetEnd`, `previewUrl`, `fullUrl`, `spotifyId`, `hasPreview`, `hasFullTrack`, `waveform[]`, `gradientFrom/Via/To`, `likes`, `comments`, `saves`, `shares`, `plays`, `username`, `userAvatar`, `caption`, `genre`, `moods[]`

### Types

| File | Nội dung |
|---|---|
| `types/song.ts` | Interface `Song` với audio contract đầy đủ |
| `types/artist.ts` | Interface `Artist` |
| `types/feed-item.ts` | `FeedItem`, `FeedResponse`, `FeedType` |
| `types/search.ts` | `SearchResult`, `SearchQuery` |
| `types/contracts.ts` | 6 API contracts chính thức (Feed, Library, Recommendation, Playback, Search, Profile) |

### Services API Layer

```
services/
├── config.ts                    ← USE_MOCK_DATA flag + MOCK_DELAY_MS
├── search.ts                    ← searchAll() trả về grouped results
├── auth.ts                      ← mock login/register với stubs commented
├── user.ts                      ← saveUserPreferences() mock
├── spotify.ts                   ← Spotify integration stub
└── api/
    ├── client.ts                ← ApiClient class (commented), stub export
    ├── feed.service.ts          ← getForYouFeed(), getFollowingFeed()
    ├── song.service.ts          ← getFullSong(), likeSong(), saveSong()
    ├── profile.service.ts       ← getUserProfile(), getLibrary()
    └── recommendation.service.ts← getRecommendations() với 5 scoring rules
```

**Pattern**: mỗi service có stub thật bị comment → chỉ cần uncomment + set `USE_MOCK_DATA = false` để chuyển sang API thật.

---

## Phase 6 — Recommendation & Personalization

**Mục tiêu**: Onboarding thực sự ảnh hưởng đến feed.

### Onboarding → Feed pipeline
1. User chọn mood/genre trong `OnboardingModal`
2. Kết quả lưu vào `usePreferencesStore` (persist trong session)
3. `SwipeFeed` đọc `selectedMoods`, `selectedGenres` từ store
4. `scoreSong()` tính điểm: genre match +2, mood match +1.5, jitter +0.3
5. Feed For You sort theo điểm → bài phù hợp xuất hiện đầu tiên

### Mock Recommendation Rules
- Bài hát trùng genre với user preference: **+2 điểm**
- Bài hát có mood khớp: **+1.5 điểm**
- Bài hát từ artist đang follow: **+1 điểm**
- Bài đã nghe gần đây: **-0.5 điểm** (giảm lặp)
- Random jitter: **+0–0.5** (freshness)

---

## Phase 7 — Polish & Bug Fixes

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

### UX Improvements
- Progress bar: hover → thumb tròn 16px, drag-to-seek với vùng hit 24px
- Marquee tên bài: luôn cuộn, tốc độ tùy trạng thái phát
- ThemeToggle: rewrite với Material Symbols `dark_mode`/`light_mode`
- Following tab empty state: danh sách suggested artists để follow ngay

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
│   ├── login/page.tsx
│   ├── register/page.tsx
│   ├── search/page.tsx
│   ├── profile/page.tsx
│   ├── settings/page.tsx
│   ├── inbox/page.tsx
│   ├── upload/page.tsx
│   ├── globals.css
│   └── api/auth/login/route.ts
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
│   │   └── theme-provider.tsx
│   └── ui/
│       ├── avatar.tsx
│       ├── button.tsx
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
│   ├── config.ts                ← USE_MOCK_DATA flag
│   ├── auth.ts
│   ├── search.ts
│   ├── user.ts
│   ├── spotify.ts
│   └── api/
│       ├── client.ts
│       ├── feed.service.ts
│       ├── song.service.ts
│       ├── profile.service.ts
│       └── recommendation.service.ts
├── stores/
│   ├── auth.ts
│   ├── feed.ts
│   ├── library.ts
│   ├── player.ts
│   ├── preferences.ts
│   ├── search.ts
│   ├── social.ts
│   └── toast.ts
├── types/
│   ├── index.ts
│   ├── artist.ts
│   ├── contracts.ts             ← 6 locked API contracts
│   ├── feed-item.ts
│   ├── search.ts
│   └── song.ts
├── hooks/
│   └── use-mounted.ts
├── lib/
│   ├── format.ts
│   └── utils.ts
└── constants/
    └── nav.ts
```

---

## Checklist Phase tiếp theo (Backend Handoff)

- [ ] Set `NEXT_PUBLIC_API_BASE_URL` trong `.env.local`
- [ ] Uncomment `ApiClient` trong `services/api/client.ts`
- [ ] Set `USE_MOCK_DATA = false` trong `services/config.ts`
- [ ] Uncomment real API call trong từng service file
- [ ] Persist `useLibraryStore` lên backend qua `song.service.ts`
- [ ] Persist `usePreferencesStore` lên backend qua `user.ts`
- [ ] Implement real audio playback với `previewUrl` / `fullUrl`
- [ ] Implement JWT auth thay mock session
- [ ] Thêm pagination cursor cho feed API
- [ ] Thêm error boundary và error states
- [ ] Implement optimistic updates cho like/save/follow
