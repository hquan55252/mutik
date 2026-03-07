import type { User } from "./types";

export const MOCK_USERS: (User & { password: string })[] = [
  {
    id: "1",
    email: "demo@mutik.app",
    password: "demo1234",
    displayName: "Minh Anh",
    avatar: "MA",
    spotifyConnected: true,
    onboardingCompleted: true,
    createdAt: "2025-01-15T08:00:00Z",
  },
  {
    id: "2",
    email: "test@mutik.app",
    password: "test1234",
    displayName: "Thanh Tùng",
    avatar: "TT",
    spotifyConnected: false,
    onboardingCompleted: false,
    createdAt: "2025-03-01T10:30:00Z",
  },
];

export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 6,
  DISPLAY_NAME_MIN_LENGTH: 2,
} as const;

export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: "Email hoặc mật khẩu không đúng.",
  EMAIL_EXISTS: "Email này đã được sử dụng.",
  INVALID_EMAIL: "Vui lòng nhập email hợp lệ.",
  PASSWORD_TOO_SHORT: `Mật khẩu tối thiểu ${VALIDATION.PASSWORD_MIN_LENGTH} ký tự.`,
  NAME_TOO_SHORT: "Tên hiển thị tối thiểu 2 ký tự.",
  NETWORK_ERROR: "Lỗi kết nối. Vui lòng thử lại.",
} as const;
