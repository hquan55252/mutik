import type { Song } from "./song";
import type { Artist } from "./artist";
import type { MusicProvider } from "./provider";

export interface SearchResult {
  songs: Song[];
  artists: Artist[];
  genres: string[];
  /** Which providers contributed to this result set. */
  sources?: MusicProvider[];
}

export interface SearchQuery {
  q: string;
  genre?: string;
  mood?: string;
  limit?: number;
  /** Restrict search to specific providers (default: all enabled). */
  providers?: MusicProvider[];
}
