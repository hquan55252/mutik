/**
 * NextAuth Route Placeholder
 *
 * Reserved for future third-party auth integration (e.g., Spotify OAuth
 * via NextAuth.js). Currently returns a mock response.
 *
 * When Spotify Client ID and Secret are configured, uncomment the
 * NextAuth handler and configure the SpotifyProvider.
 */

export function GET() {
  return new Response("Auth not configured", { status: 200 });
}

export function POST() {
  return new Response("Auth not configured", { status: 200 });
}
