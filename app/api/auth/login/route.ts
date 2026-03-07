import { NextResponse } from "next/server";

// ─── REAL IMPLEMENTATION (uncomment when backend is ready) ──────────
/*
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(request: Request) {
  try {
    await connectDB();
    const { email, password } = await request.json();

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(
        { message: "Email hoặc mật khẩu không đúng." },
        { status: 401 }
      );
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return NextResponse.json(
        { message: "Email hoặc mật khẩu không đúng." },
        { status: 401 }
      );
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" }
    );

    return NextResponse.json({
      user: {
        id: user._id,
        email: user.email,
        displayName: user.displayName,
        avatar: user.avatar,
        spotifyConnected: user.spotifyConnected,
        onboardingCompleted: user.onboardingCompleted,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { message: "Lỗi server." },
      { status: 500 }
    );
  }
}
*/

// ─── MOCK IMPLEMENTATION ────────────────────────────────────────────

const MOCK_USERS = [
  {
    id: "1",
    email: "demo@mutik.app",
    password: "demo1234",
    displayName: "Minh Anh",
  },
  {
    id: "2",
    email: "test@mutik.app",
    password: "test1234",
    displayName: "Thanh Tùng",
  },
];

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    await new Promise((r) => setTimeout(r, 500));

    const user = MOCK_USERS.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      return NextResponse.json(
        { message: "Email hoặc mật khẩu không đúng." },
        { status: 401 }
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
    return NextResponse.json(
      { message: "Lỗi server." },
      { status: 500 }
    );
  }
}
