/**
 * Re-exports from canonical source.
 * Single source of truth: services/api/search.service.ts
 */
export { searchAll, searchSongs, getGenreTags, getTrendingSongs } from "./api/search.service";
export type { GroupedSearchResult } from "./api/search.service";
