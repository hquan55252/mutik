"use client";

import { motion } from "framer-motion";

type ErrorVariant = "fetch" | "offline" | "auth" | "audio" | "generic";

interface ErrorStateProps {
  variant?: ErrorVariant;
  title?: string;
  description?: string;
  onRetry?: () => void;
  compact?: boolean;
}

const ICONS: Record<ErrorVariant, string> = {
  fetch: "cloud_off",
  offline: "wifi_off",
  auth: "lock",
  audio: "music_off",
  generic: "error_outline",
};

const TITLES: Record<ErrorVariant, string> = {
  fetch: "Không thể tải dữ liệu",
  offline: "Không có kết nối mạng",
  auth: "Phiên đăng nhập hết hạn",
  audio: "Không thể phát nhạc",
  generic: "Đã xảy ra lỗi",
};

const DESCRIPTIONS: Record<ErrorVariant, string> = {
  fetch: "Kiểm tra kết nối mạng và thử lại.",
  offline: "Hãy kết nối Internet để tiếp tục sử dụng.",
  auth: "Vui lòng đăng nhập lại để tiếp tục.",
  audio: "Nguồn nhạc không khả dụng hoặc đã bị gỡ.",
  generic: "Vui lòng thử lại sau.",
};

export default function ErrorState({
  variant = "generic",
  title,
  description,
  onRetry,
  compact = false,
}: ErrorStateProps) {
  const icon = ICONS[variant];
  const heading = title ?? TITLES[variant];
  const desc = description ?? DESCRIPTIONS[variant];

  if (compact) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "12px 16px",
          borderRadius: 14,
          background: "rgba(232,101,90,0.08)",
          border: "1px solid rgba(232,101,90,0.2)",
        }}
      >
        <span
          className="material-symbols-outlined"
          style={{ fontSize: 20, color: "#E8655A", fontVariationSettings: "'FILL' 0" }}
        >
          {icon}
        </span>
        <span style={{ flex: 1, fontSize: 13, color: "var(--text-secondary)" }}>{heading}</span>
        {onRetry && (
          <button
            onClick={onRetry}
            style={{
              padding: "4px 12px",
              borderRadius: 8,
              border: "1px solid rgba(232,101,90,0.3)",
              background: "transparent",
              color: "#E8655A",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Thử lại
          </button>
        )}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: compact ? "24px 16px" : "56px 24px",
        gap: 12,
        textAlign: "center",
      }}
    >
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: "50%",
          background: "rgba(232,101,90,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span
          className="material-symbols-outlined"
          style={{ fontSize: 32, color: "#E8655A", fontVariationSettings: "'FILL' 0" }}
        >
          {icon}
        </span>
      </div>

      <div>
        <p style={{ fontSize: 16, fontWeight: 600, color: "var(--text-primary)", marginBottom: 6 }}>
          {heading}
        </p>
        <p style={{ fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5, maxWidth: 280 }}>
          {desc}
        </p>
      </div>

      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            marginTop: 8,
            padding: "10px 28px",
            borderRadius: 12,
            border: "none",
            background: "#C9935A",
            color: "#100C08",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "inherit",
            transition: "transform 0.12s",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.transform = "scale(1.04)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.transform = "scale(1)"; }}
        >
          Thử lại
        </button>
      )}

      {variant === "auth" && (
        <button
          onClick={() => { window.location.href = "/login"; }}
          style={{
            padding: "10px 28px",
            borderRadius: 12,
            border: "1px solid var(--border-subtle)",
            background: "transparent",
            color: "var(--text-primary)",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          Đăng nhập lại
        </button>
      )}
    </motion.div>
  );
}
