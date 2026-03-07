import type { Artist } from "@/types/artist";
import type { MusicProvider } from "@/types/provider";

type MockArtistInput = Omit<Artist, "provider" | "providerId" | "providerIds" | "externalUrl">;

function withProviderFields(artist: MockArtistInput): Artist {
  const provider: MusicProvider = "spotify";
  return {
    ...artist,
    provider,
    providerId: artist.id,
    providerIds: {},
    externalUrl: null,
  };
}

const rawArtists: MockArtistInput[] = [
  {
    id: "artist-1",
    name: "JVKE",
    username: "@jvke_official",
    avatar: "JV",
    followers: 4200000,
    genre: ["Pop"],
    bio: "Making music that sounds like feelings.",
    verified: true,
    gradientFrom: "#2C1F14",
    gradientTo: "#C9935A",
  },
  {
    id: "artist-2",
    name: "Powfu",
    username: "@powfu",
    avatar: "PW",
    followers: 3100000,
    genre: ["Lo-fi"],
    bio: "Lo-fi hip hop for the ones who can't sleep.",
    verified: false,
    gradientFrom: "#1A1008",
    gradientTo: "#8B6347",
  },
  {
    id: "artist-3",
    name: "Ed Sheeran",
    username: "@edsheeran",
    avatar: "ES",
    followers: 82000000,
    genre: ["Pop", "Acoustic"],
    bio: "Singer-songwriter from Suffolk, UK.",
    verified: true,
    gradientFrom: "#0E0A06",
    gradientTo: "#D4703A",
  },
  {
    id: "artist-6",
    name: "Kacey Musgraves",
    username: "@kaceymusgraves",
    avatar: "KM",
    followers: 9800000,
    genre: ["Country", "Pop"],
    bio: "Follow your arrow wherever it points.",
    verified: true,
    gradientFrom: "#1C1208",
    gradientTo: "#E8A060",
  },
  {
    id: "artist-7",
    name: "Dua Lipa",
    username: "@dualipa",
    avatar: "DL",
    followers: 71000000,
    genre: ["Pop", "Dance"],
    bio: "Rules are meant to be broken.",
    verified: true,
    gradientFrom: "#0A0814",
    gradientTo: "#7B4FBB",
  },
  {
    id: "artist-10",
    name: "The Weeknd",
    username: "@theweeknd",
    avatar: "TW",
    followers: 98000000,
    genre: ["R&B", "Pop"],
    bio: "Feel it coming.",
    verified: true,
    gradientFrom: "#0E0308",
    gradientTo: "#CC2244",
  },
  {
    id: "artist-11",
    name: "Đen Vâu",
    username: "@den_vau",
    avatar: "ĐV",
    followers: 6200000,
    genre: ["Hip-hop", "Indie"],
    bio: "Rap về những điều bình dị nhất.",
    verified: true,
    gradientFrom: "#0A0C08",
    gradientTo: "#4E7A2E",
  },
  {
    id: "artist-13",
    name: "Hoài Lâm",
    username: "@hoailam",
    avatar: "HL",
    followers: 4500000,
    genre: ["Ballad"],
    bio: "Tiếng hát chạm đến trái tim.",
    verified: true,
    gradientFrom: "#10080C",
    gradientTo: "#A04060",
  },
];

export const mockArtists: Artist[] = rawArtists.map(withProviderFields);
export const suggestedArtists = mockArtists.slice(0, 4);
