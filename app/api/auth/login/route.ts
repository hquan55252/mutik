/**
 * Mock Login Route Handler
 *
 * Architecture: frontend-only. This is a mock route for development.
 * In production, auth would use a third-party provider (e.g., NextAuth
 * with social login) — not a custom MongoDB/JWT backend.
 */

import { NextResponse } from "next/server";

const MOCK_USERS = [
  { id: "1", email: "demo@mutik.app", password: "demo1234", displayName: "Minh Anh" },
  { id: "2", email: "test@mutik.app", password: "test1234", displayName: "Thanh Tùng" },
];

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    await new Promise((r) => setTimeout(r, 500));

    const user = MOCK_USERS.find((u) => u.email === email && u.password === password);

    if (!user) {
      return NextResponse.json(
        { message: "Email hoặc mật khẩu không đúng." },
        { status: 401 },
      );
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        spotifyConnected: false,
        onboardingCompleted: false,
        createdAt: new Date().toISOString(),
      },
      token: `mock-jwt-${user.id}`,
    });
  } catch {
    return NextResponse.json({ message: "Lỗi server." }, { status: 500 });
  }
}
