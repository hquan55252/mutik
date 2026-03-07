import type { Comment } from "./types";

export const MOCK_COMMENTS: Record<string, Comment[]> = {
  "1": [
    { id: "c1", userId: "u1", username: "@melodylover", userAvatar: "ML", text: "Golden Hour never gets old! Pure vibes", likes: 243, timeAgo: "2h" },
    { id: "c2", userId: "u2", username: "@nightowl_beats", userAvatar: "NO", text: "This is my study playlist essential", likes: 89, timeAgo: "4h" },
    { id: "c3", userId: "u3", username: "@chillwave_", userAvatar: "CW", text: "JVKE is so underrated honestly", likes: 412, timeAgo: "6h" },
    { id: "c4", userId: "u4", username: "@saigon_music", userAvatar: "SM", text: "Nghe hoài không chán luôn", likes: 67, timeAgo: "8h" },
    { id: "c5", userId: "u5", username: "@vinyl_collector", userAvatar: "VC", text: "The production on this track is insane", likes: 156, timeAgo: "1d" },
  ],
  "2": [
    { id: "c6", userId: "u1", username: "@melodylover", userAvatar: "ML", text: "death bed hits different at 2am", likes: 521, timeAgo: "1h" },
    { id: "c7", userId: "u6", username: "@lofi_girl", userAvatar: "LG", text: "beabadoobee's voice is heavenly", likes: 334, timeAgo: "3h" },
    { id: "c8", userId: "u3", username: "@chillwave_", userAvatar: "CW", text: "Comfort song forever", likes: 198, timeAgo: "5h" },
  ],
  "3": [
    { id: "c9", userId: "u2", username: "@nightowl_beats", userAvatar: "NO", text: "Ed Sheeran never misses", likes: 187, timeAgo: "2h" },
    { id: "c10", userId: "u4", username: "@saigon_music", userAvatar: "SM", text: "Acoustic perfection", likes: 93, timeAgo: "7h" },
  ],
  default: [
    { id: "cd1", userId: "u1", username: "@melodylover", userAvatar: "ML", text: "Love this song!", likes: 42, timeAgo: "1h" },
    { id: "cd2", userId: "u3", username: "@chillwave_", userAvatar: "CW", text: "Adding to my playlist", likes: 18, timeAgo: "3h" },
  ],
};
