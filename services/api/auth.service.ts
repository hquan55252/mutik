/**
 * Auth Service
 *
 * Endpoints:
 *   POST /auth/login       → LoginResponse
 *   POST /auth/register    → RegisterResponse
 *   POST /auth/logout      → void
 *   GET  /auth/me          → GetMeResponse
 *   POST /auth/refresh     → RefreshTokenResponse
 *
 * TODO (backend): Uncomment real API calls and remove mock block.
 */

import type {
  LoginRequest, LoginResponse,
  RegisterRequest, RegisterResponse,
  GetMeResponse,
  ApiEnvelope,
} from "@/types/contracts";
import type { User } from "@/types/user";
import { MOCK_USERS } from "@/features/auth/constants";
import { MOCK_DELAY_MS } from "../config";
import { wrapOk, wrapError, unwrap } from "./envelope";

// ─── REAL API (uncomment when backend is ready) ──────────────────────
/*
import { apiClient } from "./client";

async function loginRaw(req: LoginRequest): Promise<ApiEnvelope<LoginResponse>> {
  return apiClient!.rawPost("/auth/login", req);
}
async function registerRaw(req: RegisterRequest): Promise<ApiEnvelope<RegisterResponse>> {
  return apiClient!.rawPost("/auth/register", req);
}
async function logoutRaw(): Promise<ApiEnvelope<null>> {
  return apiClient!.rawPost("/auth/logout", {});
}
async function getMeRaw(): Promise<ApiEnvelope<GetMeResponse>> {
  return apiClient!.rawGet("/auth/me");
}
*/

// ─── MOCK ────────────────────────────────────────────────────────────
let mockUserDB = [...MOCK_USERS];
let nextId = mockUserDB.length + 1;

async function loginMock(req: LoginRequest): Promise<ApiEnvelope<LoginResponse>> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));

  const found = mockUserDB.find(
    (u) => u.email === req.email && u.password === req.password,
  );

  if (!found) {
    return wrapError(null as unknown as LoginResponse, {
      code: "INVALID_CREDENTIALS",
      message: "Email hoặc mật khẩu không đúng",
      retryable: false,
    });
  }

  const { password: _, ...user } = found;
  return wrapOk<LoginResponse>({
    user,
    token: `mock-jwt-${user.id}`,
    refreshToken: `mock-refresh-${user.id}`,
    expiresAt: new Date(Date.now() + 3600_000).toISOString(),
  });
}

async function registerMock(req: RegisterRequest): Promise<ApiEnvelope<RegisterResponse>> {
  await new Promise((r) => setTimeout(r, MOCK_DELAY_MS));

  if (mockUserDB.some((u) => u.email === req.email)) {
    return wrapError(null as unknown as RegisterResponse, {
      code: "EMAIL_EXISTS",
      message: "Email đã tồn tại",
      retryable: false,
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

  return wrapOk<RegisterResponse>({
    user,
    token: `mock-jwt-${user.id}`,
    refreshToken: `mock-refresh-${user.id}`,
    expiresAt: new Date(Date.now() + 3600_000).toISOString(),
  });
}

async function logoutMock(): Promise<ApiEnvelope<null>> {
  await new Promise((r) => setTimeout(r, 150));
  return wrapOk(null);
}

async function getMeMock(): Promise<ApiEnvelope<GetMeResponse>> {
  await new Promise((r) => setTimeout(r, 200));
  return wrapError(null as unknown as GetMeResponse, {
    code: "AUTH_EXPIRED",
    message: "Phiên đăng nhập hết hạn",
    retryable: false,
  });
}

// ─── PUBLIC API (consumers call these) ───────────────────────────────
export async function loginAPI(credentials: LoginRequest): Promise<LoginResponse> {
  return unwrap(await loginMock(credentials));
}

export async function registerAPI(credentials: RegisterRequest): Promise<RegisterResponse> {
  return unwrap(await registerMock(credentials));
}

export async function logoutAPI(): Promise<void> {
  unwrap(await logoutMock());
}

export async function getMeAPI(): Promise<GetMeResponse> {
  return unwrap(await getMeMock());
}
