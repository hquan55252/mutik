import type { MoodItem } from "./types";

export const MOODS: MoodItem[] = [
  { id: "Chill", label: "Chill", icon: "self_improvement" },
  { id: "Sôi động", label: "Sôi động", icon: "celebration" },
  { id: "Tập trung", label: "Tập trung", icon: "psychology" },
  { id: "Buồn", label: "Buồn", icon: "water_drop" },
  { id: "Lãng mạn", label: "Lãng mạn", icon: "favorite" },
  { id: "Quyết tâm", label: "Quyết tâm", icon: "fitness_center" },
  { id: "Thư giãn", label: "Thư giãn", icon: "spa" },
  { id: "Night Drive", label: "Night Drive", icon: "directions_car" },
];

export const GENRES: string[] = [
  "Pop", "Indie", "Rap/Hip-hop", "R&B",
  "EDM", "Lo-Fi", "Acoustic", "Rock",
];

export const MAX_SELECTIONS = 3;
