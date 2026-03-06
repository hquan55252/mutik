import { mockSongs } from "@/data/mockSongs";
import { Song } from "@/data/mockSongs";

/**
 * MOCK API SERVICE: Spotify
 * This service returns mock data right now but leaves the integration code commented out for when the backend is ready.
 */

export async function getRecommendations(moods: string[], genres: string[]): Promise<Song[]> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // --- REAL IMPLEMENTATION (COMMENTED OUT) ---
  /*
  const session = await getSession(); // next-auth hook
  if (!session || !session.accessToken) throw new Error("Unauthorized");

  // Construct Spotify API query parameters based on moods and genres
  const seedGenres = genres.join(',');
  const query = new URLSearchParams({
    seed_genres: seedGenres,
    limit: '10',
    // We could map moods to target_valence, target_energy etc.
  });

  const res = await fetch(`https://api.spotify.com/v1/recommendations?${query}`, {
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
    },
  });

  if (!res.ok) throw new Error("Failed to fetch from Spotify");
  const data = await res.json();
  
  // Transform Spotify Tracks to our Song interface...
  return data.tracks.map(track => ({ ... }));
  */

  // --- MOCK IMPLEMENTATION ---
  console.log("Mock getRecommendations called with:", moods, genres);
  return mockSongs;
}
