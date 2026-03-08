export {
  resolvePlayback,
  canPlayInApp,
  hasExternalLink,
} from "./resolve-playback";

export { registerProvider, getProvider, getAllProviders } from "./registry";
export type { ProviderAdapter } from "./registry";

export { SpotifyAdapter } from "./spotify/spotify.client";
export { AudiusAdapter } from "./audius/audius.client";

// Auto-register available providers on module load
import { registerProvider } from "./registry";
import { SpotifyAdapter } from "./spotify/spotify.client";
import { AudiusAdapter } from "./audius/audius.client";

registerProvider(SpotifyAdapter);
registerProvider(AudiusAdapter);
