/**
 * Comment domain type — single source of truth.
 * Previously in features/feed/types.ts.
 */

export interface Comment {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  text: string;
  likes: number;
  timeAgo: string;
  isLiked?: boolean;
}
