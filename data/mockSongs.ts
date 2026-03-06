export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // seconds
  previewUrl: string | null;
  // Gradient colors simulating album art
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
  // Social counts
  likes: number;
  comments: number;
  saves: number;
  shares: number;
  // User info
  username: string;
  userAvatar: string; // initials fallback
  caption: string;
  genre: string;
}

export const mockSongs: Song[] = [
  {
    id: "1",
    title: "Golden Hour",
    artist: "JVKE",
    album: "this is what ____ feels like",
    duration: 209,
    previewUrl: null,
    gradientFrom: "#2C1F14",
    gradientVia: "#5C3A1E",
    gradientTo: "#C9935A",
    likes: 284700,
    comments: 4312,
    saves: 18940,
    shares: 9210,
    username: "@jvke_official",
    userAvatar: "JV",
    caption: "this feeling when it all comes together ✨",
    genre: "Pop",
  },
  {
    id: "2",
    title: "Coffee for Your Head",
    artist: "Powfu ft. beabadoobee",
    album: "death bed",
    duration: 173,
    previewUrl: null,
    gradientFrom: "#1A1008",
    gradientVia: "#3D2B1A",
    gradientTo: "#8B6347",
    likes: 531200,
    comments: 8741,
    saves: 42100,
    shares: 21500,
    username: "@powfu",
    userAvatar: "PW",
    caption: "don't stay awake for too long 🌙",
    genre: "Lo-fi",
  },
  {
    id: "3",
    title: "Autumn Leaves",
    artist: "Ed Sheeran",
    album: "x (Multiply)",
    duration: 252,
    previewUrl: null,
    gradientFrom: "#0E0A06",
    gradientVia: "#4A2810",
    gradientTo: "#D4703A",
    likes: 189300,
    comments: 2987,
    saves: 15620,
    shares: 7340,
    username: "@edsheeran",
    userAvatar: "ES",
    caption: "like autumn leaves, we fall apart 🍂",
    genre: "Acoustic",
  },
  {
    id: "4",
    title: "Caramel",
    artist: "Suzanne Vega",
    album: "Nine Objects of Desire",
    duration: 237,
    previewUrl: null,
    gradientFrom: "#160F08",
    gradientVia: "#533520",
    gradientTo: "#B07845",
    likes: 74500,
    comments: 1203,
    saves: 8870,
    shares: 3120,
    username: "@suzannevega",
    userAvatar: "SV",
    caption: "it's not unusual to be warm all over 🎶",
    genre: "Jazz",
  },
  {
    id: "5",
    title: "Breathe (2 AM)",
    artist: "Anna Nalick",
    album: "Wreck of the Day",
    duration: 254,
    previewUrl: null,
    gradientFrom: "#12100E",
    gradientVia: "#2E2218",
    gradientTo: "#7A5C40",
    likes: 412000,
    comments: 6129,
    saves: 33800,
    shares: 14700,
    username: "@annanalick",
    userAvatar: "AN",
    caption: "just breathe 🌬️",
    genre: "Indie",
  },
  {
    id: "6",
    title: "Slow Burn",
    artist: "Kacey Musgraves",
    album: "Golden Hour",
    duration: 228,
    previewUrl: null,
    gradientFrom: "#1C1208",
    gradientVia: "#6B4520",
    gradientTo: "#E8A060",
    likes: 328600,
    comments: 5410,
    saves: 27300,
    shares: 11900,
    username: "@kaceymusgraves",
    userAvatar: "KM",
    caption: "taking it one day at a time ☀️",
    genre: "Country",
  },
];

export function formatLikes(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return String(n);
}
