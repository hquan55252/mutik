/**
 * Spotify integration.
 * Re-exports recommendation from canonical source.
 * Single source of truth: services/api/recommendation.service.ts
 */
export { getRecommendations } from "./api/recommendation.service";
