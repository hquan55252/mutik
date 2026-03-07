# Mutik — Project Structure & Architecture Guide

> Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · shadcn/ui · Framer Motion · NextAuth · Zustand

---

## 1. Folder Structure

```
mutik/
├── app/                              # ← Chỉ chứa routes, layouts, pages
│   ├── globals.css
│   ├── layout.tsx                    #    Root layout (fonts, providers)
│   ├── page.tsx                      #    Home page
│   ├── profile/
│   │   └── page.tsx
│   └── api/
│       └── auth/
│           └── [...nextauth]/
│               └── route.ts
│
├── components/                       # ← Shared, reusable, không chứa business logic
│   ├── icons/
│   │   └── index.tsx                 #    SVG icon components
│   ├── layout/                       #    App shell (navigation, sidebars)
│   │   ├── bottom-nav-bar.tsx
│   │   ├── desktop-header.tsx
│   │   ├── desktop-sidebar.tsx
│   │   └── top-nav-bar.tsx
│   ├── providers/
│   │   └── theme-provider.tsx
│   └── ui/                           #    shadcn/ui primitives + custom shared
│       ├── avatar.tsx
│       ├── button.tsx                #    shadcn Button (CVA)
│       ├── tag-selector.tsx          #    Reusable pill/chip selector ★
│       └── theme-toggle.tsx
│
├── features/                         # ← Feature modules (business logic + UI)
│   ├── auth/
│   │   └── components/
│   │       └── login-modal.tsx
│   ├── feed/
│   │   └── components/
│   │       ├── action-column.tsx
│   │       ├── music-info.tsx
│   │       ├── swipe-card.tsx
│   │       └── swipe-feed.tsx
│   ├── onboarding/
│   │   ├── components/
│   │   │   └── onboarding-modal.tsx
│   │   ├── constants.ts              #    Moods, genres data
│   │   └── types.ts                  #    OnboardingModalProps, MoodItem...
│   └── profile/
│       └── components/
│           └── profile-content.tsx
│
├── hooks/                            # ← Custom hooks dùng chung
│   └── use-mounted.ts                #    Tránh hydration mismatch
│
├── lib/                              # ← Utilities, config, helpers
│   ├── utils.ts                      #    cn() utility
│   └── format.ts                     #    formatLikes, formatDuration...
│
├── services/                         # ← API clients / external integrations
│   ├── spotify.ts
│   └── user.ts
│
├── stores/                           # ← Zustand stores
│   └── .gitkeep
│
├── types/                            # ← Shared types/interfaces
│   ├── song.ts                       #    Song interface
│   └── index.ts                      #    Re-export barrel
│
├── constants/                        # ← App-wide constants
│   └── nav.ts                        #    Navigation items, routes
│
└── data/                             # ← Mock data (xóa khi có backend)
    └── mock-songs.ts
```

---

## 2. Vai trò từng thư mục

| Thư mục | Vai trò | Ví dụ |
|---------|---------|-------|
| `app/` | **Routes only.** Chứa page, layout, route handlers. Không chứa logic. | `page.tsx`, `layout.tsx` |
| `components/ui/` | **Shared primitives.** Không biết business logic, chỉ nhận props. | `Button`, `Avatar`, `TagSelector` |
| `components/layout/` | **App shell.** Navigation bars, sidebars, headers. | `BottomNavBar`, `DesktopHeader` |
| `components/providers/` | **React Context wrappers.** | `ThemeProvider` |
| `components/icons/` | **SVG icon components.** | `HeartIcon`, `HomeIcon` |
| `features/` | **Feature modules.** Mỗi feature có components, constants, types riêng. | `features/onboarding/` |
| `hooks/` | **Shared custom hooks.** Dùng chung giữa nhiều features. | `useMounted` |
| `lib/` | **Utilities.** Pure functions, config, helpers. | `cn()`, `formatLikes()` |
| `services/` | **External APIs.** Spotify, user database, etc. | `spotify.ts`, `user.ts` |
| `stores/` | **Zustand stores.** Global state management. | `usePlayerStore` |
| `types/` | **Shared TypeScript types.** Dùng chung giữa features. | `Song`, `User` |
| `constants/` | **App-wide constants.** Config, enums, static data. | Navigation items |
| `data/` | **Mock data.** Sẽ xóa khi có real backend. | `mockSongs` |

---

## 3. Naming Conventions

### Files — `kebab-case`

```
components/ui/tag-selector.tsx      ✅
components/ui/TagSelector.tsx       ❌
features/onboarding/constants.ts    ✅
```

### Components — `PascalCase`

```tsx
export default function TagSelector() {}   ✅
export default function tagSelector() {}   ❌
```

### Hooks — `use-` prefix, `camelCase` export

```
hooks/use-mounted.ts                       File: kebab-case
export function useMounted() {}            Export: camelCase với use- prefix
```

### Stores — domain name, `use-` prefix

```
stores/use-player-store.ts                 File: kebab-case
export const usePlayerStore = create(...)   Export: camelCase
```

### Services — domain name

```
services/spotify.ts                         ✅
services/spotifyService.ts                  ❌ (thừa suffix)
```

### Types — `PascalCase` export, domain file

```
types/song.ts       → export interface Song {}
types/index.ts      → barrel re-export
```

---

## 4. Shared UI Architecture với shadcn/ui

### Nguyên tắc

```
components/ui/          ← shadcn primitives + custom shared components
                           Không import từ features/
                           Không biết business logic
                           Props rõ ràng, composable
```

### Khi nào đặt trong `components/ui/`?

| Tiêu chí | Ví dụ |
|----------|-------|
| Dùng ≥ 2 nơi trong app | `Avatar`, `Button`, `TagSelector` |
| Không chứa business logic | `TagSelector` nhận data qua props |
| Là UI primitive / presentational | Input, Badge, Card, Dialog... |

### Khi nào đặt trong `features/.../components/`?

| Tiêu chí | Ví dụ |
|----------|-------|
| Chỉ dùng trong 1 feature | `OnboardingModal`, `LoginModal` |
| Chứa business logic (API calls, state) | `SwipeFeed` (manages swipe state) |
| Phụ thuộc domain data | `ActionColumn` (biết Song interface) |

### Component phân loại

| Component | Loại | Vị trí mới |
|-----------|------|-----------|
| `Button` | Shared primitive | `components/ui/button.tsx` |
| `Avatar` | Shared primitive | `components/ui/avatar.tsx` |
| `TagSelector` ★ | Shared primitive | `components/ui/tag-selector.tsx` |
| `ThemeToggle` | Shared utility | `components/ui/theme-toggle.tsx` |
| `ThemeProvider` | Provider | `components/providers/theme-provider.tsx` |
| `BottomNavBar` | Layout shell | `components/layout/bottom-nav-bar.tsx` |
| `TopNavBar` | Layout shell | `components/layout/top-nav-bar.tsx` |
| `DesktopHeader` | Layout shell | `components/layout/desktop-header.tsx` |
| `DesktopSidebar` | Layout shell | `components/layout/desktop-sidebar.tsx` |
| `LoginModal` | Feature (auth) | `features/auth/components/login-modal.tsx` |
| `OnboardingModal` | Feature (onboarding) | `features/onboarding/components/onboarding-modal.tsx` |
| `SwipeFeed` | Feature (feed) | `features/feed/components/swipe-feed.tsx` |
| `SwipeCard` | Feature (feed) | `features/feed/components/swipe-card.tsx` |
| `MusicInfo` | Feature (feed) | `features/feed/components/music-info.tsx` |
| `ActionColumn` | Feature (feed) | `features/feed/components/action-column.tsx` |

---

## 5. Feature-based Architecture

Mỗi feature folder có cấu trúc:

```
features/<feature-name>/
├── components/          # UI components thuộc feature
│   └── *.tsx
├── hooks/               # Hooks riêng cho feature (nếu cần)
├── constants.ts         # Constants riêng
├── types.ts             # Types riêng
└── index.ts             # Barrel export (optional)
```

### Feature: `onboarding`

```
features/onboarding/
├── components/
│   └── onboarding-modal.tsx    # Compose từ TagSelector
├── constants.ts                # MOODS, GENRES arrays
└── types.ts                    # MoodItem, OnboardingModalProps
```

### Feature: `feed`

```
features/feed/
└── components/
    ├── swipe-feed.tsx          # Feed container + swipe logic
    ├── swipe-card.tsx          # Card display + spinning disc
    ├── music-info.tsx          # Song info overlay
    └── action-column.tsx       # Like, save, share, comment
```

### Feature: `auth`

```
features/auth/
└── components/
    └── login-modal.tsx         # Spotify login modal
```

---

## 6. File Migration Map

| File cũ | File mới |
|---------|---------|
| `components/ui/OnboardingModal.tsx` | `features/onboarding/components/onboarding-modal.tsx` |
| `components/ui/LoginModal.tsx` | `features/auth/components/login-modal.tsx` |
| `components/ui/SwipeCard.tsx` | `features/feed/components/swipe-card.tsx` |
| `components/ui/MusicInfo.tsx` | `features/feed/components/music-info.tsx` |
| `components/ui/ActionColumn.tsx` | `features/feed/components/action-column.tsx` |
| `components/feed/SwipeFeed.tsx` | `features/feed/components/swipe-feed.tsx` |
| `components/ui/BottomNavBar.tsx` | `components/layout/bottom-nav-bar.tsx` |
| `components/ui/TopNavBar.tsx` | `components/layout/top-nav-bar.tsx` |
| `components/layout/DesktopHeader.tsx` | `components/layout/desktop-header.tsx` |
| `components/layout/DesktopSidebar.tsx` | `components/layout/desktop-sidebar.tsx` |
| `components/ui/Avatar.tsx` | `components/ui/avatar.tsx` |
| `components/ui/ThemeToggle.tsx` | `components/ui/theme-toggle.tsx` |
| `components/providers/ThemeProvider.tsx` | `components/providers/theme-provider.tsx` |
| `data/mockSongs.ts` (Song interface) | `types/song.ts` |
| `data/mockSongs.ts` (formatLikes) | `lib/format.ts` |
| `data/mockSongs.ts` (mockSongs array) | `data/mock-songs.ts` |
| _(mới)_ | `features/onboarding/constants.ts` |
| _(mới)_ | `features/onboarding/types.ts` |
| _(mới)_ | `components/ui/tag-selector.tsx` |
| _(mới)_ | `hooks/use-mounted.ts` |

---

## 7. Reusability Rules

### Rule 1: Dùng ≥ 2 nơi → shared component

```
Nếu component được dùng bởi ≥ 2 features → đưa vào components/ui/
Nếu chỉ dùng trong 1 feature → giữ trong features/.../components/
```

### Rule 2: Tách data khỏi presentation

```
❌  Component tự chứa hardcoded data (MOODS array bên trong)
✅  Data nằm trong constants.ts, component nhận qua props
```

### Rule 3: Compose từ primitives

```
❌  OnboardingModal tự render pill buttons inline
✅  OnboardingModal dùng TagSelector component
```

### Rule 4: Props rõ ràng, không dùng `any`

```tsx
// ✅
interface TagSelectorProps {
  items: TagItem[];
  selected: string[];
  maxSelect: number;
  onToggle: (id: string) => void;
}

// ❌
interface TagSelectorProps {
  data: any;
  onChange: Function;
}
```

### Rule 5: Không import features/ từ components/

```
components/ui/ → KHÔNG import từ features/
features/      → CÓ THỂ import từ components/ui/
features/      → CÓ THỂ import từ types/, constants/, lib/, services/
```

---

## 8. Code Examples

### `lib/utils.ts`

```ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### `lib/format.ts`

```ts
export function formatLikes(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return String(n);
}

export function formatDuration(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}
```

### `types/song.ts`

```ts
export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  previewUrl: string | null;
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  username: string;
  userAvatar: string;
  caption: string;
  genre: string;
}
```

### `hooks/use-mounted.ts`

```ts
import { useState, useEffect } from "react";

export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
```

### `features/onboarding/types.ts`

```ts
export interface MoodItem {
  id: string;
  label: string;
  emoji: string;
}

export interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
}
```

### `features/onboarding/constants.ts`

```ts
import type { MoodItem } from "./types";

export const MOODS: MoodItem[] = [
  { id: "Chill", label: "Chill", emoji: "🧘" },
  { id: "Sôi động", label: "Sôi động", emoji: "🎉" },
  { id: "Tập trung", label: "Tập trung", emoji: "🧠" },
  { id: "Buồn", label: "Buồn", emoji: "💧" },
  { id: "Lãng mạn", label: "Lãng mạn", emoji: "🤎" },
  { id: "Quyết tâm", label: "Quyết tâm", emoji: "🏹" },
  { id: "Thư giãn", label: "Thư giãn", emoji: "🌿" },
  { id: "Night Drive", label: "Night Drive", emoji: "🚘" },
];

export const GENRES: string[] = [
  "Pop", "Indie", "Rap/Hip-hop", "R&B",
  "EDM", "Lo-Fi", "Acoustic", "Rock",
];

export const MAX_SELECTIONS = 3;
```

### `components/ui/tag-selector.tsx`

```tsx
"use client";

import { cn } from "@/lib/utils";

export interface TagItem {
  id: string;
  label: string;
  emoji?: string;
}

interface TagSelectorProps {
  items: TagItem[];
  selected: string[];
  maxSelect: number;
  onToggle: (id: string) => void;
  className?: string;
}

export function TagSelector({
  items,
  selected,
  maxSelect,
  onToggle,
  className,
}: TagSelectorProps) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {items.map((item) => {
        const isSelected = selected.includes(item.id);
        return (
          <button
            key={item.id}
            onClick={() => {
              if (isSelected || selected.length < maxSelect) {
                onToggle(item.id);
              }
            }}
            className={cn(
              "px-4 py-2 rounded-full font-medium text-sm",
              "transition-all duration-200 hover:scale-105",
              "flex items-center gap-1.5",
              isSelected
                ? "bg-[#D4A373] border border-[#D4A373] text-[#181310] shadow-[0_0_16px_rgba(212,163,115,0.35)]"
                : "bg-[#282019] border border-[#3D3126] text-[#E8D9C8]"
            )}
          >
            {item.emoji && (
              <span className="text-base leading-none">{item.emoji}</span>
            )}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
```

### `features/onboarding/components/onboarding-modal.tsx`

```tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TagSelector } from "@/components/ui/tag-selector";
import { saveUserPreferences } from "@/services/user";
import { MOODS, GENRES, MAX_SELECTIONS } from "../constants";
import type { OnboardingModalProps } from "../types";

const genreTags = GENRES.map((g) => ({ id: g, label: g }));

export default function OnboardingModal({ isOpen, onComplete }: OnboardingModalProps) {
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const toggle = (id: string, list: string[], set: (v: string[]) => void) => {
    set(list.includes(id) ? list.filter((i) => i !== id) : [...list, id]);
  };

  const handleSave = async () => {
    if (!selectedMoods.length || !selectedGenres.length) return;
    setIsSaving(true);
    await saveUserPreferences(selectedMoods, selectedGenres);
    setIsSaving(false);
    onComplete();
  };

  const isValid = selectedMoods.length > 0 && selectedGenres.length > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="relative bg-[#181310] rounded-3xl w-full max-w-sm flex flex-col h-[85vh] max-h-[700px] overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 pt-8 pb-4 text-center shrink-0">
              <h1 className="text-4xl font-bold text-[#F4EDE4] mb-2 font-display">
                Gu của bạn?
              </h1>
              <p className="text-sm text-[#9B8C7E] leading-relaxed px-2">
                Chọn tối đa 3 thẻ mỗi loại để Mutik gợi ý nhạc chuẩn nhất cho bạn.
              </p>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto px-6 pb-28 space-y-8 scrollbar-hide">
              <Section title="Tâm trạng" count={selectedMoods.length} max={MAX_SELECTIONS}>
                <TagSelector
                  items={MOODS}
                  selected={selectedMoods}
                  maxSelect={MAX_SELECTIONS}
                  onToggle={(id) => toggle(id, selectedMoods, setSelectedMoods)}
                />
              </Section>

              <Section title="Thể loại yêu thích" count={selectedGenres.length} max={MAX_SELECTIONS}>
                <TagSelector
                  items={genreTags}
                  selected={selectedGenres}
                  maxSelect={MAX_SELECTIONS}
                  onToggle={(id) => toggle(id, selectedGenres, setSelectedGenres)}
                />
              </Section>
            </div>

            {/* CTA */}
            <div className="absolute bottom-0 w-full p-6 rounded-b-3xl bg-gradient-to-t from-[#181310] via-[#181310] to-transparent">
              <button
                disabled={!isValid || isSaving}
                onClick={handleSave}
                className={cn(
                  "w-full py-4 rounded-2xl font-bold text-lg bg-[#D4A373] text-[#181310]",
                  "transition-all duration-200",
                  isValid
                    ? "hover:scale-[1.02] active:scale-[0.98] shadow-lg"
                    : "opacity-50 cursor-not-allowed"
                )}
              >
                {isSaving ? "Đang lưu..." : "Bắt đầu khám phá"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Section({
  title,
  count,
  max,
  children,
}: {
  title: string;
  count: number;
  max: number;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-semibold text-xl text-[#C4A98D]">{title}</h2>
        <span className="border border-[#45372B] rounded-full px-3 py-1 text-sm text-[#9B8C7E]">
          {count}/{max}
        </span>
      </div>
      {children}
    </section>
  );
}
```

---

## 9. Migration Plan

### Phase 1 — Tạo cấu trúc (không break gì)

```
1. Tạo folders: types/, constants/, hooks/, stores/, features/
2. Tạo types/song.ts        ← copy Song interface từ data/mockSongs.ts
3. Tạo lib/format.ts        ← move formatLikes, formatDuration
4. Tạo hooks/use-mounted.ts ← extract từ ThemeToggle
```

### Phase 2 — Tạo shared components mới

```
5. Tạo components/ui/tag-selector.tsx   ← reusable pill selector
6. Rename files sang kebab-case trong components/ui/ và components/layout/
```

### Phase 3 — Tạo features

```
7. Tạo features/onboarding/ (constants.ts, types.ts, components/onboarding-modal.tsx)
8. Tạo features/auth/components/login-modal.tsx
9. Tạo features/feed/components/ (swipe-feed, swipe-card, music-info, action-column)
```

### Phase 4 — Cập nhật imports trong app/

```
10. Cập nhật app/page.tsx         ← import từ features/ và components/layout/
11. Cập nhật app/profile/page.tsx ← import từ features/ và components/layout/
12. Cập nhật components/layout/desktop-header.tsx ← import LoginModal từ features/auth/
```

### Phase 5 — Cleanup

```
13. Xóa files cũ (components/ui/OnboardingModal.tsx, etc.)
14. Xóa components/feed/ folder
15. Cập nhật data/mockSongs.ts ← import Song từ types/song.ts
16. Verify build: npm run build
```

### Thứ tự an toàn

```
Tạo file mới → Cập nhật imports → Xóa file cũ → Verify build
```

Không bao giờ xóa file cũ trước khi file mới đã được import đúng.

---

## 10. Import Aliases

Đã cấu hình sẵn trong `tsconfig.json`:

```json
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}
```

Các alias sử dụng:

```ts
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { TagSelector } from "@/components/ui/tag-selector";
import { Song } from "@/types/song";
import { MOODS } from "@/features/onboarding/constants";
import { usePlayerStore } from "@/stores/use-player-store";
import { useMounted } from "@/hooks/use-mounted";
import { saveUserPreferences } from "@/services/user";
```

---

## 11. Barrel Exports

### Dùng barrel khi:
- Folder có ≥ 3 exports liên quan (VD: `types/index.ts`)
- Public API rõ ràng

### Không dùng barrel khi:
- Feature chỉ có 1 component (import trực tiếp)
- Gây circular dependency
- Bundle size bị ảnh hưởng (tree-shaking không hiệu quả)

### Ví dụ hợp lý:

```ts
// types/index.ts
export type { Song } from "./song";
export type { User } from "./user";

// components/icons/index.tsx — đã có sẵn, hợp lý vì nhiều icons
```

### Không cần barrel:

```ts
// features/onboarding/index.ts — KHÔNG cần
// Chỉ có 1 component export, import trực tiếp:
import OnboardingModal from "@/features/onboarding/components/onboarding-modal";
```
