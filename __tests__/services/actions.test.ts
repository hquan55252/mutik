import { describe, it, expect, beforeEach } from "vitest";
import { useLibraryStore } from "@/stores/library";
import { useToastStore } from "@/stores/toast";
import { toggleLikeSong, toggleSaveSong } from "@/services/actions";

beforeEach(() => {
  useLibraryStore.setState({
    likedIds: [],
    savedIds: [],
    recentIds: [],
  });
  useToastStore.setState({ toasts: [] });
});

// ─── toggleLikeSong ──────────────────────────────────────────────────

describe("toggleLikeSong", () => {
  it("likes an unliked song", () => {
    toggleLikeSong("s1");
    expect(useLibraryStore.getState().isLiked("s1")).toBe(true);
  });

  it("unlikes a liked song", () => {
    useLibraryStore.setState({ likedIds: ["s1"] });

    toggleLikeSong("s1");
    expect(useLibraryStore.getState().isLiked("s1")).toBe(false);
  });

  it("shows success toast on like", () => {
    toggleLikeSong("s1");

    const toasts = useToastStore.getState().toasts;
    expect(toasts.some((t) => t.type === "success")).toBe(true);
  });
});

// ─── toggleSaveSong ──────────────────────────────────────────────────

describe("toggleSaveSong", () => {
  it("saves an unsaved song", () => {
    toggleSaveSong("s2");
    expect(useLibraryStore.getState().isSaved("s2")).toBe(true);
  });

  it("unsaves a saved song", () => {
    useLibraryStore.setState({ savedIds: ["s2"] });

    toggleSaveSong("s2");
    expect(useLibraryStore.getState().isSaved("s2")).toBe(false);
  });

  it("shows success toast on save", () => {
    toggleSaveSong("s2");

    const toasts = useToastStore.getState().toasts;
    expect(toasts.some((t) => t.type === "success")).toBe(true);
  });
});

// ─── Idempotency ─────────────────────────────────────────────────────

describe("idempotency", () => {
  it("double-toggle like returns to original state", () => {
    toggleLikeSong("s3");
    expect(useLibraryStore.getState().isLiked("s3")).toBe(true);

    toggleLikeSong("s3");
    expect(useLibraryStore.getState().isLiked("s3")).toBe(false);
  });

  it("double-toggle save returns to original state", () => {
    toggleSaveSong("s3");
    expect(useLibraryStore.getState().isSaved("s3")).toBe(true);

    toggleSaveSong("s3");
    expect(useLibraryStore.getState().isSaved("s3")).toBe(false);
  });
});
