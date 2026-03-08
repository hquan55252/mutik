import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { PlaybackController } from "@/services/playback-controller";
import type { PlaybackStatus, PlaybackProgress, PlaybackMode, PlaybackSource } from "@/types/playback";
import type { Song } from "@/types/song";
import { makeSong } from "../helpers/make-song";

// MockPlaybackEngine uses setTimeout(80ms) for ready and setInterval(100ms) for ticks
const ENGINE_READY_MS = 80;
const TICK_MS = 100;

function createController() {
  const ctrl = (PlaybackController as any).instance || new (PlaybackController as any)();
  const statuses: PlaybackStatus[] = [];
  const progresses: PlaybackProgress[] = [];
  const songChanges: { song: Song | null; mode: PlaybackMode; source: PlaybackSource }[] = [];

  ctrl.subscribe(
    (p) => progresses.push(p),
    (s) => statuses.push(s),
    (song, mode, source) => songChanges.push({ song, mode, source }),
  );

  return { ctrl, statuses, progresses, songChanges };
}

describe("PlaybackController", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    (PlaybackController as any).instance = undefined; // reset singleton if implemented as such
  });

  // ─── Load & basic transitions ──────────────────────────────────────

  describe("load", () => {
    it("transitions idle → loading → playing", () => {
      const { ctrl, statuses } = createController();
      const song = makeSong();

      ctrl.load(song);
      expect(ctrl.getStatus()).toBe("loading");

      vi.advanceTimersByTime(ENGINE_READY_MS);
      expect(ctrl.getStatus()).toBe("playing");
      expect(statuses).toEqual(["idle", "loading", "playing"]);
    });

    it("sets correct song and mode", () => {
      const { ctrl } = createController();
      const song = makeSong({ id: "s1" });

      ctrl.load(song, "preview", "library");
      expect(ctrl.getCurrentSong()?.id).toBe("s1");
      expect(ctrl.getMode()).toBe("preview");
      expect(ctrl.getSource()).toBe("library");
    });

    it("emits songChange callback on load", () => {
      const { ctrl, songChanges } = createController();
      const song = makeSong();

      ctrl.load(song, "full", "search");
      expect(songChanges).toHaveLength(1);
      expect(songChanges[0]).toEqual({ song, mode: "full", source: "search" });
    });

    it("is a no-op when reloading the same song/mode while playing", () => {
      const { ctrl, statuses } = createController();
      const song = makeSong();

      ctrl.load(song);
      vi.advanceTimersByTime(ENGINE_READY_MS);
      statuses.length = 0;

      ctrl.load(song);
      expect(statuses).toHaveLength(0);
      expect(ctrl.getStatus()).toBe("playing");
    });

    it("resumes if same song reloaded while paused", () => {
      const { ctrl } = createController();
      const song = makeSong();

      ctrl.load(song);
      vi.advanceTimersByTime(ENGINE_READY_MS);
      ctrl.pause();
      expect(ctrl.getStatus()).toBe("paused");

      ctrl.load(song);
      expect(ctrl.getStatus()).toBe("playing");
    });

    it("stops previous song when loading a different one", () => {
      const { ctrl, songChanges } = createController();
      const song1 = makeSong({ id: "a" });
      const song2 = makeSong({ id: "b" });

      ctrl.load(song1);
      vi.advanceTimersByTime(ENGINE_READY_MS);

      ctrl.load(song2);
      expect(ctrl.getCurrentSong()?.id).toBe("b");
      expect(ctrl.getStatus()).toBe("loading");
    });
  });

  // ─── Play / Pause / Toggle ─────────────────────────────────────────

  describe("play / pause / togglePlay", () => {
    it("pause sets status to paused", () => {
      const { ctrl } = createController();
      ctrl.load(makeSong());
      vi.advanceTimersByTime(ENGINE_READY_MS);

      ctrl.pause();
      expect(ctrl.getStatus()).toBe("paused");
    });

    it("play after pause resumes", () => {
      const { ctrl } = createController();
      ctrl.load(makeSong());
      vi.advanceTimersByTime(ENGINE_READY_MS);

      ctrl.pause();
      ctrl.play();
      expect(ctrl.getStatus()).toBe("playing");
    });

    it("togglePlay switches between playing and paused", () => {
      const { ctrl } = createController();
      ctrl.load(makeSong());
      vi.advanceTimersByTime(ENGINE_READY_MS);

      expect(ctrl.getStatus()).toBe("playing");
      ctrl.togglePlay();
      expect(ctrl.getStatus()).toBe("paused");
      ctrl.togglePlay();
      expect(ctrl.getStatus()).toBe("playing");
    });

    it("play does nothing with no song loaded", () => {
      const { ctrl, statuses } = createController();
      ctrl.play();
      expect(statuses).toHaveLength(0);
    });

    it("play from ended state resets position to 0", () => {
      const { ctrl } = createController();
      const song = makeSong({ snippetStart: 0, snippetEnd: 0.5, duration: 10 });

      ctrl.load(song, "full");
      vi.advanceTimersByTime(ENGINE_READY_MS);

      // Advance well past the full duration to trigger ended
      vi.advanceTimersByTime(10_000 + TICK_MS);
      expect(ctrl.getStatus()).toBe("ended");

      ctrl.play();
      expect(ctrl.getStatus()).toBe("playing");
      expect(ctrl.getProgress().currentTimeMs).toBe(0);
    });
  });

  // ─── Seek ──────────────────────────────────────────────────────────

  describe("seek", () => {
    it("updates progress to the correct percentage", () => {
      const { ctrl } = createController();
      const song = makeSong({ snippetStart: 0, snippetEnd: 10, duration: 10 });

      ctrl.load(song, "full");
      vi.advanceTimersByTime(ENGINE_READY_MS);

      ctrl.seek(50);
      const prog = ctrl.getProgress();
      expect(prog.percent).toBeCloseTo(50, 1);
      expect(prog.currentTimeMs).toBeCloseTo(5000, -1);
    });

    it("clamps seek below 0 to 0", () => {
      const { ctrl } = createController();
      ctrl.load(makeSong(), "full");
      vi.advanceTimersByTime(ENGINE_READY_MS);

      ctrl.seek(-10);
      expect(ctrl.getProgress().percent).toBe(0);
    });

    it("clamps seek above 100 to 100", () => {
      const { ctrl } = createController();
      ctrl.load(makeSong(), "full");
      vi.advanceTimersByTime(ENGINE_READY_MS);

      ctrl.seek(150);
      expect(ctrl.getProgress().percent).toBe(100);
    });
  });

  // ─── Stop ──────────────────────────────────────────────────────────

  describe("stop", () => {
    it("resets state to idle and clears song", () => {
      const { ctrl, songChanges } = createController();
      ctrl.load(makeSong());
      vi.advanceTimersByTime(ENGINE_READY_MS);

      ctrl.stop();
      expect(ctrl.getStatus()).toBe("idle");
      expect(ctrl.getCurrentSong()).toBeNull();
      expect(songChanges.at(-1)?.song).toBeNull();
    });
  });

  // ─── Snippet (preview) mode: looping ───────────────────────────────

  describe("preview mode — snippet looping", () => {
    it("loops back to start when snippet reaches end", () => {
      const { ctrl } = createController();
      // 1 second snippet for fast test
      const song = makeSong({ snippetStart: 0, snippetEnd: 1, duration: 60 });

      ctrl.load(song, "preview");
      vi.advanceTimersByTime(ENGINE_READY_MS);
      expect(ctrl.getStatus()).toBe("playing");

      // Advance past snippet duration (1000ms = 10 ticks of 100ms)
      vi.advanceTimersByTime(1000);

      // Should still be playing (looped), not ended
      expect(ctrl.getStatus()).toBe("playing");
      expect(ctrl.getProgress().currentTimeMs).toBe(0);
    });

    it("sets durationMs to snippet length, not full duration", () => {
      const { ctrl } = createController();
      const song = makeSong({ snippetStart: 30, snippetEnd: 60, duration: 180 });

      ctrl.load(song, "preview");
      expect(ctrl.getProgress().durationMs).toBe(30_000);
    });
  });

  // ─── Full mode: ends instead of looping ────────────────────────────

  describe("full mode — no looping", () => {
    it("emits ended status when playback reaches end", () => {
      const { ctrl, statuses } = createController();
      const song = makeSong({ snippetStart: 0, snippetEnd: 1, duration: 1 });

      ctrl.load(song, "full");
      vi.advanceTimersByTime(ENGINE_READY_MS);
      statuses.length = 0;

      vi.advanceTimersByTime(1000 + TICK_MS);
      expect(ctrl.getStatus()).toBe("ended");
      expect(statuses).toContain("ended");
    });

    it("sets durationMs to full song duration", () => {
      const { ctrl } = createController();
      const song = makeSong({ duration: 240 });

      ctrl.load(song, "full");
      expect(ctrl.getProgress().durationMs).toBe(240_000);
    });
  });

  // ─── transitionToFull ──────────────────────────────────────────────

  describe("transitionToFull", () => {
    it("switches mode from preview to full", () => {
      const { ctrl, songChanges } = createController();
      const song = makeSong();

      ctrl.load(song, "preview");
      vi.advanceTimersByTime(ENGINE_READY_MS);

      ctrl.transitionToFull();
      expect(ctrl.getMode()).toBe("full");
      expect(songChanges.at(-1)?.mode).toBe("full");
    });

    it("preserves proportional playback position", () => {
      const { ctrl } = createController();
      // snippet 0-10s, full 100s
      const song = makeSong({ snippetStart: 0, snippetEnd: 10, duration: 100 });

      ctrl.load(song, "preview");
      vi.advanceTimersByTime(ENGINE_READY_MS);

      // Seek to 50% of snippet (5s / 10s)
      ctrl.seek(50);
      const preTransitionPercent = ctrl.getProgress().percent;

      ctrl.transitionToFull();
      // 50% of snippet → 5s absolute → should be near 5000ms in full mode
      const fullProgress = ctrl.getProgress();
      expect(fullProgress.currentTimeMs).toBeCloseTo(5000, -2);
      expect(fullProgress.durationMs).toBe(100_000);
    });

    it("maintains playing state through transition", () => {
      const { ctrl } = createController();
      const song = makeSong();

      ctrl.load(song, "preview");
      vi.advanceTimersByTime(ENGINE_READY_MS);
      expect(ctrl.getStatus()).toBe("playing");

      ctrl.transitionToFull();
      vi.advanceTimersByTime(ENGINE_READY_MS);
      expect(ctrl.getStatus()).toBe("playing");
    });

    it("is a no-op if already in full mode", () => {
      const { ctrl, songChanges } = createController();
      const song = makeSong();

      ctrl.load(song, "full");
      vi.advanceTimersByTime(ENGINE_READY_MS);
      const changeCount = songChanges.length;

      ctrl.transitionToFull();
      expect(songChanges.length).toBe(changeCount);
    });

    it("is a no-op with no song loaded", () => {
      const { ctrl } = createController();
      ctrl.transitionToFull();
      expect(ctrl.getStatus()).toBe("idle");
    });
  });

  // ─── Engine error handling ─────────────────────────────────────────

  describe("engine error delegation", () => {
    it("onEngineError with no_source sets unavailable", () => {
      const { ctrl } = createController();
      ctrl.load(makeSong());

      ctrl.onEngineError("no_source");
      expect(ctrl.getStatus()).toBe("unavailable");
    });

    it("onEngineError with other detail sets error", () => {
      const { ctrl } = createController();
      ctrl.load(makeSong());

      ctrl.onEngineError("network_failure");
      expect(ctrl.getStatus()).toBe("error");
    });

    it("onEngineBuffering while playing sets loading", () => {
      const { ctrl } = createController();
      ctrl.load(makeSong());
      vi.advanceTimersByTime(ENGINE_READY_MS);
      expect(ctrl.getStatus()).toBe("playing");

      ctrl.onEngineBuffering();
      expect(ctrl.getStatus()).toBe("loading");
    });

    it("onEngineBuffering while not playing is ignored", () => {
      const { ctrl } = createController();
      ctrl.load(makeSong());
      vi.advanceTimersByTime(ENGINE_READY_MS);
      ctrl.pause();

      ctrl.onEngineBuffering();
      expect(ctrl.getStatus()).toBe("paused");
    });
  });

  // ─── Progress emission ─────────────────────────────────────────────

  describe("progress tracking", () => {
    it("emits progress updates during playback", () => {
      const { ctrl, progresses } = createController();
      const song = makeSong({ snippetStart: 0, snippetEnd: 5, duration: 60 });

      ctrl.load(song, "preview");
      vi.advanceTimersByTime(ENGINE_READY_MS);
      progresses.length = 0;

      vi.advanceTimersByTime(TICK_MS * 3);
      expect(progresses.length).toBeGreaterThanOrEqual(3);
      expect(progresses[0].currentTimeMs).toBe(TICK_MS);
      expect(progresses[0].percent).toBeCloseTo((TICK_MS / 5000) * 100, 1);
    });

    it("getProgress returns snippet boundaries", () => {
      const { ctrl } = createController();
      const song = makeSong({ snippetStart: 30, snippetEnd: 60, duration: 180 });

      ctrl.load(song, "preview");
      const prog = ctrl.getProgress();
      expect(prog.snippetStartMs).toBe(30_000);
      expect(prog.snippetEndMs).toBe(60_000);
    });
  });

  // ─── Subscribe / Unsubscribe ───────────────────────────────────────

  describe("subscribe / unsubscribe", () => {
    it("stops emitting after unsubscribe", () => {
      const { ctrl, statuses } = createController();
      ctrl.load(makeSong());
      const countBefore = statuses.length;

      ctrl.unsubscribe();
      ctrl.pause();
      ctrl.play();
      expect(statuses.length).toBe(countBefore);
    });
  });
});
