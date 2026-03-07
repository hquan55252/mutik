import type { MusicProvider } from "./provider";

export interface Artist {
  id: string;
  name: string;
  username: string;
  avatar: string;           // initials for gradient avatar
  followers: number;
  genre: string[];
  bio: string;
  verified: boolean;
  gradientFrom: string;
  gradientTo: string;

  // ─── Provider ──────────────────────────────────────────────────────
  provider: MusicProvider;                            // primary source provider
  providerId: string;                                 // ID in the primary provider's system
  providerIds: Partial<Record<MusicProvider, string>>;// cross-provider ID map
  externalUrl: string | null;                         // link to artist page on external service
}
