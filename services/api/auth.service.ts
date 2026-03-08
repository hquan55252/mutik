/**
 * Auth Service (Mock)
 *
 * Architecture: frontend-only. Auth is mock-only for development.
 * In production, this would be replaced with a third-party auth provider
 * (e.g., NextAuth.js with social providers) rather than a custom backend.
 *
 * No custom JWT, MongoDB, or bcrypt backend is planned or needed.
 */

import type {
  LoginRequest, LoginResponse,
  RegisterRequest, RegisterResponse,
  GetMeResponse,
} from "@/types/contracts";
import type { User } from "@/types/user";
import { MOCK_USERS } from "@/features/auth/constants";
import { MOCK_DELAY_MS } from "../config";

// ─── MOCK IMPLEMENTATION ────────────────────────────────────────────

let mockUserDB = [...MOCK_USERS];
let nextId = mockUserDB.length + 1;

async function loginMock(req: LoginRequest): Promise<LoginResponse> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));

  const found = mockUserDB.find(
    (u) => u.email === req.email && u.password === req.password,
  );

  if (!found) {
    throw Object.assign(new Error("Email hoặc mật khẩu không đúng"), {
      code: "INVALID_CREDENTIALS",
    });
  }

  const { password: _, ...user } = found;
  return {
    user,
    token: `mock-jwt-${user.id}`,
    refreshToken: `mock-refresh-${user.id}`,
    expiresAt: new Date(Date.now() + 3600_000).toISOString(),
  };
}

async function registerMock(req: RegisterRequest): Promise<RegisterResponse> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));

  if (mockUserDB.some((u) => u.email === req.email)) {
    throw Object.assign(new Error("Email đã tồn tại"), {
      code: "EMAIL_EXISTS",
    });
  }

  const newUser: User & { password: string } = {
    id: String(nextId++),
    email: req.email,
    password: req.password,
    displayName: req.displayName,
    spotifyConnected: false,
    onboardingCompleted: false,
    createdAt: new Date().toISOString(),
  };
  mockUserDB.push(newUser);
  const { password: _, ...user } = newUser;

  return {
    user,
    token: `mock-jwt-${user.id}`,
    refreshToken: `mock-refresh-${user.id}`,
    expiresAt: new Date(Date.now() + 3600_000).toISOString(),
  };
}

// ─── PUBLIC API ──────────────────────────────────────────────────────

export async function loginAPI(credentials: LoginRequest): Promise<LoginResponse> {
  return loginMock(credentials);
}

export async function registerAPI(credentials: RegisterRequest): Promise<RegisterResponse> {
  return registerMock(credentials);
}

export async function logoutAPI(): Promise<void> {
  await new Promise((r) => setTimeout(r, 150));
}

export async function getMeAPI(): Promise<GetMeResponse> {
  await new Promise((r) => setTimeout(r, 200));
  throw Object.assign(new Error("Phiên đăng nhập hết hạn"), {
    code: "AUTH_EXPIRED",
  });
}
