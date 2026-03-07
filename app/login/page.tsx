"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { SpotifyIcon } from "@/components/icons";
import { AuthInput } from "@/features/auth/components/auth-input";
import { useAuthStore } from "@/stores/auth";
import { VALIDATION, AUTH_ERRORS } from "@/features/auth/constants";

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading, error, clearError } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const validate = (): boolean => {
    const errors: typeof fieldErrors = {};

    if (!email.trim()) {
      errors.email = "Vui lòng nhập email.";
    } else if (!VALIDATION.EMAIL_REGEX.test(email)) {
      errors.email = AUTH_ERRORS.INVALID_EMAIL;
    }

    if (!password) {
      errors.password = "Vui lòng nhập mật khẩu.";
    } else if (password.length < VALIDATION.PASSWORD_MIN_LENGTH) {
      errors.password = AUTH_ERRORS.PASSWORD_TOO_SHORT;
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    if (!validate()) return;

    const success = await login(email, password);
    if (success) {
      router.push("/");
    }
  };

  const handleSpotifyLogin = () => {
    // ─── REAL IMPLEMENTATION (uncomment when Spotify OAuth is ready) ───
    // signIn("spotify", { callbackUrl: "/" });

    // ─── MOCK ───
    console.log("Mock: Spotify OAuth triggered");
    router.push("/");
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#100C08",
        padding: 16,
      }}
    >
      {/* Ambient glow */}
      <div
        style={{
          position: "fixed",
          top: "20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: 320,
          height: 320,
          borderRadius: "50%",
          background: "rgba(201, 147, 90, 0.06)",
          filter: "blur(100px)",
          pointerEvents: "none",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", damping: 28, stiffness: 260 }}
        style={{
          width: "100%",
          maxWidth: 400,
          borderRadius: 28,
          background: "#1E1610",
          boxShadow: "0 8px 60px rgba(0, 0, 0, 0.7)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Card glow */}
        <div
          style={{
            position: "absolute",
            top: -60,
            right: -60,
            width: 140,
            height: 140,
            borderRadius: "50%",
            background: "#C9935A",
            filter: "blur(80px)",
            opacity: 0.12,
            pointerEvents: "none",
          }}
        />

        <div style={{ padding: "44px 32px 36px", position: "relative" }}>
          {/* Logo + Title */}
          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "#2C1F14",
                border: "1.5px solid rgba(201, 147, 90, 0.25)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 20,
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-playfair)",
                  fontSize: 28,
                  fontWeight: 700,
                  color: "#C9935A",
                  lineHeight: 1,
                  paddingTop: 2,
                }}
              >
                M
              </span>
            </div>

            <h1
              style={{
                fontFamily: "var(--font-playfair)",
                fontSize: 26,
                fontWeight: 700,
                color: "#FAF3EC",
                lineHeight: 1.2,
                marginBottom: 8,
              }}
            >
              Đăng nhập
            </h1>
            <p style={{ fontSize: 14, color: "#A08060", lineHeight: 1.6 }}>
              Chào mừng trở lại Mutik
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <AuthInput
                label="Email"
                type="email"
                value={email}
                onChange={(v) => {
                  setEmail(v);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: undefined }));
                  if (error) clearError();
                }}
                placeholder="you@email.com"
                error={fieldErrors.email}
                autoFocus
              />

              <AuthInput
                label="Mật khẩu"
                type="password"
                value={password}
                onChange={(v) => {
                  setPassword(v);
                  if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: undefined }));
                  if (error) clearError();
                }}
                placeholder="••••••"
                error={fieldErrors.password}
              />
            </div>

            {/* Server error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  marginTop: 14,
                  padding: "10px 14px",
                  borderRadius: 12,
                  background: "rgba(220, 80, 60, 0.1)",
                  border: "1px solid rgba(220, 80, 60, 0.25)",
                  fontSize: 13,
                  color: "#E8655A",
                  textAlign: "center",
                }}
              >
                {error}
              </motion.div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: "100%",
                height: 50,
                marginTop: 24,
                borderRadius: 14,
                border: "none",
                background: "#C9935A",
                color: "#100C08",
                fontSize: 16,
                fontWeight: 600,
                cursor: isLoading ? "not-allowed" : "pointer",
                opacity: isLoading ? 0.6 : 1,
                transition: "opacity 0.2s, transform 0.15s",
                fontFamily: "inherit",
              }}
              onMouseDown={(e) => {
                if (!isLoading) (e.currentTarget.style.transform = "scale(0.98)");
              }}
              onMouseUp={(e) => {
                e.currentTarget.style.transform = "scale(1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>
          </form>

          {/* Divider */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              margin: "24px 0",
            }}
          >
            <div
              style={{
                flex: 1,
                height: 1,
                background: "rgba(201, 147, 90, 0.15)",
              }}
            />
            <span style={{ fontSize: 12, color: "#8D623F", fontWeight: 500 }}>
              hoặc
            </span>
            <div
              style={{
                flex: 1,
                height: 1,
                background: "rgba(201, 147, 90, 0.15)",
              }}
            />
          </div>

          {/* Spotify */}
          <button
            onClick={handleSpotifyLogin}
            style={{
              width: "100%",
              height: 50,
              borderRadius: 14,
              border: "1.5px solid rgba(29, 185, 84, 0.3)",
              background: "rgba(29, 185, 84, 0.08)",
              color: "#1DB954",
              fontSize: 15,
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              transition: "background 0.2s, border-color 0.2s",
              fontFamily: "inherit",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(29, 185, 84, 0.15)";
              e.currentTarget.style.borderColor = "rgba(29, 185, 84, 0.5)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(29, 185, 84, 0.08)";
              e.currentTarget.style.borderColor = "rgba(29, 185, 84, 0.3)";
            }}
          >
            <SpotifyIcon size={20} />
            Tiếp tục với Spotify
          </button>

          {/* Register link */}
          <p
            style={{
              textAlign: "center",
              marginTop: 28,
              fontSize: 14,
              color: "#A08060",
            }}
          >
            Chưa có tài khoản?{" "}
            <Link
              href="/register"
              style={{
                color: "#C9935A",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Đăng ký ngay
            </Link>
          </p>

          {/* Demo hint */}
          <div
            style={{
              marginTop: 20,
              padding: "10px 14px",
              borderRadius: 12,
              background: "#2C1F14",
              border: "1px solid rgba(201, 147, 90, 0.15)",
              textAlign: "center",
            }}
          >
            <p style={{ fontSize: 11, color: "#8D623F", marginBottom: 4 }}>
              Tài khoản demo
            </p>
            <p style={{ fontSize: 13, color: "#C9935A", fontWeight: 500 }}>
              demo@mutik.app / demo1234
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
