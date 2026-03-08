/**
 * Mock Register Route Handler
 *
 * Architecture: frontend-only. This is a mock route for development.
 * In production, auth would use a third-party provider — not a custom backend.
 */

import { NextResponse } from "next/server";

const registeredEmails = new Set(["demo@mutik.app", "test@mutik.app"]);
let nextId = 3;

export async function POST(request: Request) {
  try {
    const { email, password, displayName } = await request.json();
    await new Promise((r) => setTimeout(r, 500));

    if (!email || !password || !displayName) {
      return NextResponse.json(
        { message: "Thiếu thông tin bắt buộc." },
        { status: 400 },
      );
    }

    if (registeredEmails.has(email)) {
      return NextResponse.json(
        { message: "Email này đã được sử dụng." },
        { status: 409 },
      );
    }

    registeredEmails.add(email);
    const userId = String(nextId++);

    return NextResponse.json(
      {
        user: {
          id: userId,
          email,
          displayName,
          spotifyConnected: false,
          onboardingCompleted: false,
          createdAt: new Date().toISOString(),
        },
        token: `mock-jwt-${userId}`,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json({ message: "Lỗi server." }, { status: 500 });
  }
}
