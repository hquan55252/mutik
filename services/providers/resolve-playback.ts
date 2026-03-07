/**
 * Playback Resolution
 *
 * Given a Song, decides the best way to play it:
 *   1. in_app_full    — full-length streaming inside the app
 *   2. in_app_snippet — snippet/preview streaming (~30 s)
 *   3. external_link  — deep-link to an external service
 *   4. unavailable    — no playback option exists
 *
 * The resolver walks a priority chain and returns the first viable
 * option. The order is configurable via the `prefer` parameter.
 *
 * Resolution rules by provider capability:
 *
 *   Provider      | Full stream | Preview | Deep-link
 *   ──────────────|─────────────|─────────|──────────
 *   Spotify       | No*         | Yes     | Yes
 *   Audius        | Yes         | Yes     | Yes
 *   SoundCloud    | No*         | Yes     | Yes
 *   Last.fm       | No          | No      | Yes
 *   Apple Music   | No*         | Yes     | Yes
 *
 *   * Full streaming may become available with premium/partner APIs.
 */

import type { Song } from "@/types/song";
import type { MusicProvider, PlaybackResolution } from "@/types/provider";
import { getProviderLabel, buildExternalUrl } from "@/types/provider";
import { PREFER_FULL_STREAM } from "../config";

// ─── Strategy functions ────────────────────────────────────────────

function tryFullStream(song: Song): PlaybackResolution | null {
  if (song.hasFullTrack && song.fullUrl) {
    return {
      type: "in_app_full",
      url: song.fullUrl,
      provider: song.provider,
    };
  }
  return null;
}

function trySnippet(song: Song): PlaybackResolution | null {
  if (song.hasPreview && song.previewUrl) {
    return {
      type: "in_app_snippet",
      url: song.previewUrl,
      startMs: song.snippetStart * 1000,
      endMs: song.snippetEnd * 1000,
      provider: song.provider,
    };
  }
  return null;
}

function tryExternalLink(song: Song): PlaybackResolution | null {
  if (song.externalUrl) {
    return {
      type: "external_link",
      url: song.externalUrl,
      provider: song.provider,
      label: `Play on ${getProviderLabel(song.provider)}`,
    };
  }

  const entries = Object.entries(song.providerIds) as [MusicProvider, string][];
  for (const [provider, id] of entries) {
    const url = buildExternalUrl(provider, id);
    if (url) {
      return {
        type: "external_link",
        url,
        provider,
        label: `Play on ${getProviderLabel(provider)}`,
      };
    }
  }

  return null;
}

// ─── Public API ────────────────────────────────────────────────────

/**
 * Resolve the best playback option for a song.
 *
 * @param song    The song to resolve playback for.
 * @param prefer  "full" tries full stream first (default),
 *                "snippet" tries snippet first.
 */
export function resolvePlayback(
  song: Song,
  prefer: "full" | "snippet" = PREFER_FULL_STREAM ? "full" : "snippet",
): PlaybackResolution {
  const strategies =
    prefer === "full"
      ? [tryFullStream, trySnippet, tryExternalLink]
      : [trySnippet, tryFullStream, tryExternalLink];

  for (const strategy of strategies) {
    const result = strategy(song);
    if (result) return result;
  }

  return {
    type: "unavailable",
    reason: "No playback source available for this track",
  };
}

/**
 * Quick check: can this song be played in-app at all?
 */
export function canPlayInApp(song: Song): boolean {
  return (song.hasFullTrack && !!song.fullUrl) || (song.hasPreview && !!song.previewUrl);
}

/**
 * Quick check: does this song have any external link?
 */
export function hasExternalLink(song: Song): boolean {
  return !!song.externalUrl || Object.keys(song.providerIds).length > 0;
}
