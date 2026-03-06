// --- DUMMY NEXTAUTH ROUTE ---
// Ready to be fully implemented once Spotify Client ID and Secrets are configured.

/*
import NextAuth from "next-auth";
import SpotifyProvider from "next-auth/providers/spotify";

// If we were using MongoDB Adapter:
// import { MongoDBAdapter } from "@next-auth/mongodb-adapter"
// import clientPromise from "@/lib/mongodb"

export const authOptions = {
  // adapter: MongoDBAdapter(clientPromise),
  providers: [
    SpotifyProvider({
      clientId: process.env.SPOTIFY_CLIENT_ID || "",
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET || "",
      authorization: "https://accounts.spotify.com/authorize?scope=user-read-email,user-top-read",
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        token.accessToken = account.access_token;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      return session;
    },
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
*/

// Mock exported handler so the file builds without errors while commented out.
export function GET() {
  return new Response("Mock NextAuth Route", { status: 200 });
}

export function POST() {
  return new Response("Mock NextAuth Route", { status: 200 });
}
