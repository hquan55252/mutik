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
    const { email, password, displayName } = await request.json();

    const exists = await User.findOne({ email });
    if (exists) {
      return NextResponse.json(
        { message: "Email này đã được sử dụng." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({
      email,
      password: hashedPassword,
      displayName,
      spotifyConnected: false,
      onboardingCompleted: false,
    });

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
    }, { status: 201 });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { message: "Lỗi server." },
      { status: 500 }
    );
  }
}
*/

// ─── MOCK IMPLEMENTATION ────────────────────────────────────────────

const registeredEmails = new Set(["demo@mutik.app", "test@mutik.app"]);
let nextId = 3;

export async function POST(request: Request) {
  try {
    const { email, password, displayName } = await request.json();

    await new Promise((r) => setTimeout(r, 500));

    if (!email || !password || !displayName) {
      return NextResponse.json(
        { message: "Thiếu thông tin bắt buộc." },
        { status: 400 }
      );
    }

    if (registeredEmails.has(email)) {
      return NextResponse.json(
        { message: "Email này đã được sử dụng." },
        { status: 409 }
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
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { message: "Lỗi server." },
      { status: 500 }
    );
  }
}
