import { MusicProvider } from "@/types/provider";
import { Song } from "@/types/song";
import { Artist } from "@/types/artist";
import { SearchResponse } from "@/types/contracts";

export interface ProviderAdapter {
  /** The unique identifier of the provider */
  id: MusicProvider;

  /**
   * Search for songs, artists, or genres in this provider.
   * Return empty arrays if no results are found to keep it robust.
   */
  search(query: string, limit?: number): Promise<SearchResponse>;

  /** Fetch a specific song by its provider ID */
  getSong?(id: string): Promise<Song | null>;

  /** Fetch a specific artist by their provider ID */
  getArtist?(id: string): Promise<Artist | null>;

  /** Retrieve a streamable URL for full playback, if supported by the provider */
  getStreamUrl?(song: Song): Promise<string | null>;
}

const registry = new Map<MusicProvider, ProviderAdapter>();

/**
 * Register a provider adapter into the global registry.
 */
export function registerProvider(adapter: ProviderAdapter): void {
  registry.set(adapter.id, adapter);
}

/**
 * Get a specific provider adapter.
 */
export function getProvider(id: MusicProvider): ProviderAdapter | undefined {
  return registry.get(id);
}

/**
 * Get all currently registered provider adapters.
 */
export function getAllProviders(): ProviderAdapter[] {
  return Array.from(registry.values());
}
