"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { SpotifyIcon } from "@/components/icons";
import { AuthInput } from "@/features/auth/components/auth-input";
import { useAuthStore } from "@/stores/auth";
import { VALIDATION, AUTH_ERRORS } from "@/features/auth/constants";

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading, error, clearError } = useAuthStore();

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    displayName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const validate = (): boolean => {
    const errors: typeof fieldErrors = {};

    if (!displayName.trim()) {
      errors.displayName = "Vui lòng nhập tên hiển thị.";
    } else if (displayName.trim().length < VALIDATION.DISPLAY_NAME_MIN_LENGTH) {
      errors.displayName = AUTH_ERRORS.NAME_TOO_SHORT;
    }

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

    if (!confirmPassword) {
      errors.confirmPassword = "Vui lòng xác nhận mật khẩu.";
    } else if (password !== confirmPassword) {
      errors.confirmPassword = "Mật khẩu xác nhận không khớp.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearError();
    if (!validate()) return;

    const success = await register(email, password, displayName);
    if (success) {
      router.push("/");
    }
  };

  const handleSpotifyRegister = () => {
    // ─── REAL IMPLEMENTATION (uncomment when Spotify OAuth is ready) ───
    // signIn("spotify", { callbackUrl: "/" });

    // ─── MOCK ───
    console.log("Mock: Spotify OAuth triggered for registration");
    router.push("/");
  };

  const clearFieldError = (field: keyof typeof fieldErrors) => {
    if (fieldErrors[field]) setFieldErrors((p) => ({ ...p, [field]: undefined }));
    if (error) clearError();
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
          top: "15%",
          left: "50%",
          transform: "translateX(-50%)",
          width: 360,
          height: 360,
          borderRadius: "50%",
          background: "rgba(201, 147, 90, 0.05)",
          filter: "blur(120px)",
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
            top: -80,
            left: -60,
            width: 160,
            height: 160,
            borderRadius: "50%",
            background: "#C9935A",
            filter: "blur(100px)",
            opacity: 0.1,
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            padding: "40px 32px 36px",
            position: "relative",
            maxHeight: "90vh",
            overflowY: "auto",
            scrollbarWidth: "none",
          }}
        >
          {/* Logo + Title */}
          <div style={{ textAlign: "center", marginBottom: 32 }}>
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
              Tạo tài khoản
            </h1>
            <p style={{ fontSize: 14, color: "#A08060", lineHeight: 1.6 }}>
              Khám phá âm nhạc theo cách của bạn
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit}>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <AuthInput
                label="Tên hiển thị"
                type="text"
                value={displayName}
                onChange={(v) => {
                  setDisplayName(v);
                  clearFieldError("displayName");
                }}
                placeholder="Ví dụ: Minh Anh"
                error={fieldErrors.displayName}
                autoFocus
              />

              <AuthInput
                label="Email"
                type="email"
                value={email}
                onChange={(v) => {
                  setEmail(v);
                  clearFieldError("email");
                }}
                placeholder="you@email.com"
                error={fieldErrors.email}
              />

              <AuthInput
                label="Mật khẩu"
                type="password"
                value={password}
                onChange={(v) => {
                  setPassword(v);
                  clearFieldError("password");
                }}
                placeholder="Tối thiểu 6 ký tự"
                error={fieldErrors.password}
              />

              <AuthInput
                label="Xác nhận mật khẩu"
                type="password"
                value={confirmPassword}
                onChange={(v) => {
                  setConfirmPassword(v);
                  clearFieldError("confirmPassword");
                }}
                placeholder="Nhập lại mật khẩu"
                error={fieldErrors.confirmPassword}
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
                marginTop: 22,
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
              {isLoading ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
            </button>
          </form>

          {/* Divider */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              margin: "22px 0",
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
            onClick={handleSpotifyRegister}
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
            Đăng ký với Spotify
          </button>

          {/* Login link */}
          <p
            style={{
              textAlign: "center",
              marginTop: 24,
              fontSize: 14,
              color: "#A08060",
            }}
          >
            Đã có tài khoản?{" "}
            <Link
              href="/login"
              style={{
                color: "#C9935A",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Đăng nhập
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
