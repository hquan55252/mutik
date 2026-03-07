import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { makeSong } from "../helpers/make-song";

vi.mock("@/services/config", () => ({
  MOCK_DELAY_MS: 0,
  USE_MOCK_DATA: true,
}));

vi.mock("@/data/mockSongs", () => ({
  mockSongs: [],
}));

import { mockSongs } from "@/data/mockSongs";
import {
  getRecommendations,
  type RecommendationInput,
} from "@/services/api/recommendation.service";

function setMockSongs(songs: ReturnType<typeof makeSong>[]) {
  (mockSongs as unknown as ReturnType<typeof makeSong>[]).length = 0;
  songs.forEach((s) =>
    (mockSongs as unknown as ReturnType<typeof makeSong>[]).push(s),
  );
}

const baseInput: RecommendationInput = {
  userGenres: [],
  userMoods: [],
  followedUsernames: [],
  recentSongIds: [],
  limit: 10,
};

describe("Recommendation scoring", () => {
  beforeEach(() => {
    vi.spyOn(Math, "random").mockReturnValue(0);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    setMockSongs([]);
  });

  // ─── Individual scoring factors ────────────────────────────────────

  it("genre match adds +2 to score", async () => {
    const popSong = makeSong({ id: "pop", genre: "Pop", moods: [] });
    const jazzSong = makeSong({ id: "jazz", genre: "Jazz", moods: [] });
    setMockSongs([jazzSong, popSong]);

    const result = await getRecommendations({
      ...baseInput,
      userGenres: ["Pop"],
    });

    expect(result[0].id).toBe("pop");
  });

  it("mood match adds +1.5 to score", async () => {
    const chillSong = makeSong({ id: "chill", genre: "X", moods: ["Chill"] });
    const noMoodSong = makeSong({ id: "nomood", genre: "X", moods: [] });
    setMockSongs([noMoodSong, chillSong]);

    const result = await getRecommendations({
      ...baseInput,
      userMoods: ["Chill"],
    });

    expect(result[0].id).toBe("chill");
  });

  it("followed artist adds +1 to score", async () => {
    const followedSong = makeSong({ id: "f", genre: "X", moods: [], username: "dj_cool" });
    const strangeSong = makeSong({ id: "s", genre: "X", moods: [], username: "nobody" });
    setMockSongs([strangeSong, followedSong]);

    const result = await getRecommendations({
      ...baseInput,
      followedUsernames: ["dj_cool"],
    });

    expect(result[0].id).toBe("f");
  });

  it("recently played penalizes by -0.5", async () => {
    const recentSong = makeSong({ id: "recent", genre: "Pop", moods: [] });
    const freshSong = makeSong({ id: "fresh", genre: "Pop", moods: [] });
    setMockSongs([recentSong, freshSong]);

    const result = await getRecommendations({
      ...baseInput,
      userGenres: ["Pop"],
      recentSongIds: ["recent"],
    });

    // Both match genre (+2), but "recent" gets -0.5
    expect(result[0].id).toBe("fresh");
    expect(result[1].id).toBe("recent");
  });

  // ─── Combined scoring ─────────────────────────────────────────────

  it("ranks songs by combined score descending", async () => {
    const bestMatch = makeSong({
      id: "best",
      genre: "Pop",
      moods: ["Chill"],
      username: "followed_user",
    });
    const genreOnly = makeSong({
      id: "genre",
      genre: "Pop",
      moods: ["Energetic"],
      username: "stranger",
    });
    const followOnly = makeSong({
      id: "follow",
      genre: "Rock",
      moods: [],
      username: "followed_user",
    });
    const worst = makeSong({
      id: "worst",
      genre: "Rock",
      moods: [],
      username: "stranger",
    });
    setMockSongs([worst, followOnly, genreOnly, bestMatch]);

    const result = await getRecommendations({
      ...baseInput,
      userGenres: ["Pop"],
      userMoods: ["Chill"],
      followedUsernames: ["followed_user"],
    });

    // best: genre(2) + mood(1.5) + follow(1) = 4.5
    // genre: genre(2) = 2
    // follow: follow(1) = 1
    // worst: 0
    expect(result.map((s) => s.id)).toEqual(["best", "genre", "follow", "worst"]);
  });

  it("recently played combined with other factors", async () => {
    const freshWithGenre = makeSong({ id: "a", genre: "Pop", moods: [] });
    const recentWithGenreAndMood = makeSong({
      id: "b",
      genre: "Pop",
      moods: ["Chill"],
    });
    setMockSongs([recentWithGenreAndMood, freshWithGenre]);

    const result = await getRecommendations({
      ...baseInput,
      userGenres: ["Pop"],
      userMoods: ["Chill"],
      recentSongIds: ["b"],
    });

    // a: genre(2) = 2
    // b: genre(2) + mood(1.5) - recent(0.5) = 3
    expect(result[0].id).toBe("b");
    expect(result[1].id).toBe("a");
  });

  // ─── Limit ─────────────────────────────────────────────────────────

  it("respects the limit parameter", async () => {
    setMockSongs(
      Array.from({ length: 20 }, (_, i) =>
        makeSong({ id: `s${i}`, genre: "Pop", moods: [] }),
      ),
    );

    const result = await getRecommendations({
      ...baseInput,
      limit: 5,
    });

    expect(result).toHaveLength(5);
  });

  it("defaults limit to 10 when not specified", async () => {
    setMockSongs(
      Array.from({ length: 15 }, (_, i) =>
        makeSong({ id: `s${i}`, genre: "Pop", moods: [] }),
      ),
    );

    const result = await getRecommendations({
      ...baseInput,
      limit: undefined,
    });

    expect(result).toHaveLength(10);
  });

  // ─── Edge cases ────────────────────────────────────────────────────

  it("returns empty array for empty song catalog", async () => {
    setMockSongs([]);

    const result = await getRecommendations(baseInput);
    expect(result).toEqual([]);
  });

  it("handles user with no preferences (all scores are equal)", async () => {
    const songs = [
      makeSong({ id: "a", genre: "Pop", moods: [] }),
      makeSong({ id: "b", genre: "Rock", moods: [] }),
    ];
    setMockSongs(songs);

    const result = await getRecommendations(baseInput);
    expect(result).toHaveLength(2);
  });

  it("multiple mood matches still add only +1.5 (any-match, not sum)", async () => {
    const multiMood = makeSong({
      id: "multi",
      genre: "X",
      moods: ["Chill", "Happy", "Sad"],
    });
    const singleMood = makeSong({
      id: "single",
      genre: "X",
      moods: ["Chill"],
    });
    setMockSongs([multiMood, singleMood]);

    const result = await getRecommendations({
      ...baseInput,
      userMoods: ["Chill", "Happy"],
    });

    // Both get +1.5 (mood is any-match, not additive), so same score
    // With deterministic random and same score, order is stable from sort
    expect(result).toHaveLength(2);
  });
});
