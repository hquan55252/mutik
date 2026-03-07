import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { useLibraryStore } from "@/stores/library";
import { useToastStore } from "@/stores/toast";

vi.mock("@/services/api/song.service", () => ({
  likeSong: vi.fn(),
  unlikeSong: vi.fn(),
  saveSong: vi.fn(),
  unsaveSong: vi.fn(),
}));

import {
  likeSong as likeSongAPI,
  unlikeSong as unlikeSongAPI,
  saveSong as saveSongAPI,
  unsaveSong as unsaveSongAPI,
} from "@/services/api/song.service";
import { toggleLikeSong, toggleSaveSong } from "@/services/actions";

const likeMock = likeSongAPI as ReturnType<typeof vi.fn>;
const unlikeMock = unlikeSongAPI as ReturnType<typeof vi.fn>;
const saveMock = saveSongAPI as ReturnType<typeof vi.fn>;
const unsaveMock = unsaveSongAPI as ReturnType<typeof vi.fn>;

beforeEach(() => {
  useLibraryStore.setState({
    likedIds: new Set<string>(),
    savedIds: new Set<string>(),
    recentIds: [],
  });
  useToastStore.setState({ toasts: [] });

  likeMock.mockReset().mockResolvedValue(undefined);
  unlikeMock.mockReset().mockResolvedValue(undefined);
  saveMock.mockReset().mockResolvedValue(undefined);
  unsaveMock.mockReset().mockResolvedValue(undefined);

  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

// ─── toggleLikeSong ──────────────────────────────────────────────────

describe("toggleLikeSong", () => {
  it("optimistically likes an unliked song", async () => {
    const promise = toggleLikeSong("s1");
    expect(useLibraryStore.getState().isLiked("s1")).toBe(true);

    await promise;
    expect(useLibraryStore.getState().isLiked("s1")).toBe(true);
    expect(likeMock).toHaveBeenCalledWith("s1");
  });

  it("optimistically unlikes a liked song", async () => {
    useLibraryStore.setState({ likedIds: new Set(["s1"]) });

    const promise = toggleLikeSong("s1");
    expect(useLibraryStore.getState().isLiked("s1")).toBe(false);

    await promise;
    expect(useLibraryStore.getState().isLiked("s1")).toBe(false);
    expect(unlikeMock).toHaveBeenCalledWith("s1");
  });

  it("rolls back on API failure when liking", async () => {
    likeMock.mockRejectedValueOnce(new Error("network error"));

    await toggleLikeSong("s1");

    expect(useLibraryStore.getState().isLiked("s1")).toBe(false);
  });

  it("rolls back on API failure when unliking", async () => {
    useLibraryStore.setState({ likedIds: new Set(["s1"]) });
    unlikeMock.mockRejectedValueOnce(new Error("network error"));

    await toggleLikeSong("s1");

    expect(useLibraryStore.getState().isLiked("s1")).toBe(true);
  });

  it("shows success toast on like", async () => {
    await toggleLikeSong("s1");

    const toasts = useToastStore.getState().toasts;
    expect(toasts.some((t) => t.type === "success")).toBe(true);
  });

  it("shows error toast on API failure", async () => {
    likeMock.mockRejectedValueOnce(new Error("fail"));

    await toggleLikeSong("s1");

    const toasts = useToastStore.getState().toasts;
    expect(toasts.some((t) => t.type === "error")).toBe(true);
  });
});

// ─── toggleSaveSong ──────────────────────────────────────────────────

describe("toggleSaveSong", () => {
  it("optimistically saves an unsaved song", async () => {
    const promise = toggleSaveSong("s2");
    expect(useLibraryStore.getState().isSaved("s2")).toBe(true);

    await promise;
    expect(useLibraryStore.getState().isSaved("s2")).toBe(true);
    expect(saveMock).toHaveBeenCalledWith("s2");
  });

  it("optimistically unsaves a saved song", async () => {
    useLibraryStore.setState({ savedIds: new Set(["s2"]) });

    const promise = toggleSaveSong("s2");
    expect(useLibraryStore.getState().isSaved("s2")).toBe(false);

    await promise;
    expect(useLibraryStore.getState().isSaved("s2")).toBe(false);
    expect(unsaveMock).toHaveBeenCalledWith("s2");
  });

  it("rolls back on API failure when saving", async () => {
    saveMock.mockRejectedValueOnce(new Error("network error"));

    await toggleSaveSong("s2");

    expect(useLibraryStore.getState().isSaved("s2")).toBe(false);
  });

  it("rolls back on API failure when unsaving", async () => {
    useLibraryStore.setState({ savedIds: new Set(["s2"]) });
    unsaveMock.mockRejectedValueOnce(new Error("network error"));

    await toggleSaveSong("s2");

    expect(useLibraryStore.getState().isSaved("s2")).toBe(true);
  });

  it("shows success toast on save", async () => {
    await toggleSaveSong("s2");

    const toasts = useToastStore.getState().toasts;
    expect(toasts.some((t) => t.type === "success")).toBe(true);
  });

  it("shows error toast on API failure", async () => {
    saveMock.mockRejectedValueOnce(new Error("fail"));

    await toggleSaveSong("s2");

    const toasts = useToastStore.getState().toasts;
    expect(toasts.some((t) => t.type === "error")).toBe(true);
  });
});

// ─── Idempotency ─────────────────────────────────────────────────────

describe("idempotency", () => {
  it("double-toggle like returns to original state on success", async () => {
    await toggleLikeSong("s3");
    expect(useLibraryStore.getState().isLiked("s3")).toBe(true);

    await toggleLikeSong("s3");
    expect(useLibraryStore.getState().isLiked("s3")).toBe(false);
  });

  it("double-toggle save returns to original state on success", async () => {
    await toggleSaveSong("s3");
    expect(useLibraryStore.getState().isSaved("s3")).toBe(true);

    await toggleSaveSong("s3");
    expect(useLibraryStore.getState().isSaved("s3")).toBe(false);
  });
});
