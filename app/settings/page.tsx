"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import DesktopHeader from "@/components/layout/desktop-header";
import DesktopSidebar from "@/components/layout/desktop-sidebar";
import BottomNavBar from "@/components/layout/bottom-nav-bar";
import ThemeToggle from "@/components/ui/theme-toggle";
import { useAuthStore } from "@/stores/auth";

export default function SettingsPage() {
  const router = useRouter();
  const { logout } = useAuthStore();

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden bg-[var(--bg-primary)]">
      <DesktopHeader />
      <div className="flex flex-1 overflow-hidden md:pt-[60px]">
        <DesktopSidebar />
        <main
          className="flex-1 overflow-y-auto w-full relative md:ml-[240px]"
          style={{ scrollbarWidth: "none" }}
        >
          <div style={{ maxWidth: 560, margin: "0 auto", padding: "24px 20px 120px" }}>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
              <button
                onClick={() => router.back()}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--text-primary)",
                  display: "flex",
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 24 }}>arrow_back</span>
              </button>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)" }}>Cài đặt</h1>
            </div>

            {/* Account Section */}
            <SettingsSection title="Tài khoản">
              <SettingsItem icon="person" label="Thông tin tài khoản" description="Email, tên hiển thị" />
              <SettingsItem icon="lock" label="Đổi mật khẩu" />
              <SettingsItem icon="shield" label="Bảo mật & quyền riêng tư" />
            </SettingsSection>

            {/* Preferences */}
            <SettingsSection title="Tùy chọn">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "14px 16px",
                  borderRadius: 14,
                  cursor: "pointer",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-surface)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 22, color: "var(--accent-primary)", fontVariationSettings: "'FILL' 0" }}>
                    dark_mode
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)" }}>Giao diện</span>
                </div>
                <ThemeToggle />
              </div>
              <SettingsItem icon="translate" label="Ngôn ngữ" description="Tiếng Việt" />
              <SettingsItem icon="notifications" label="Thông báo" description="Bật tất cả" />
            </SettingsSection>

            {/* Connected Services */}
            <SettingsSection title="Kết nối">
              <SpotifyConnection />
            </SettingsSection>

            {/* About */}
            <SettingsSection title="Giới thiệu">
              <SettingsItem icon="info" label="Phiên bản" description="Mutik v0.1.0" />
              <SettingsItem icon="description" label="Điều khoản sử dụng" />
              <SettingsItem icon="privacy_tip" label="Chính sách quyền riêng tư" />
            </SettingsSection>

            {/* Logout */}
            <button
              onClick={() => { logout(); router.push("/"); }}
              style={{
                width: "100%",
                height: 48,
                borderRadius: 14,
                border: "1px solid rgba(232,101,90,0.3)",
                background: "transparent",
                color: "#E8655A",
                fontSize: 15,
                fontWeight: 600,
                cursor: "pointer",
                marginTop: 8,
                fontFamily: "inherit",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(232,101,90,0.08)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
            >
              Đăng xuất
            </button>
          </div>
        </main>
      </div>
      <BottomNavBar />
    </div>
  );
}

function SettingsSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 28 }}>
      <h3 style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8, paddingLeft: 4 }}>
        {title}
      </h3>
      <div
        style={{
          borderRadius: 16,
          border: "1px solid var(--border-subtle)",
          overflow: "hidden",
        }}
      >
        {children}
      </div>
    </div>
  );
}

function SettingsItem({ icon, label, description }: { icon: string; label: string; description?: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 16px",
        cursor: "pointer",
        transition: "background 0.15s",
        borderBottom: "1px solid var(--border-subtle)",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-surface)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span className="material-symbols-outlined" style={{ fontSize: 22, color: "var(--accent-primary)", fontVariationSettings: "'FILL' 0" }}>
          {icon}
        </span>
        <div>
          <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)" }}>{label}</span>
          {description && (
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{description}</p>
          )}
        </div>
      </div>
      <span className="material-symbols-outlined" style={{ fontSize: 18, color: "var(--text-muted)" }}>chevron_right</span>
    </div>
  );
}

function SpotifyConnection() {
  const [connected, setConnected] = useState(false);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "14px 16px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 22, height: 22, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#1DB954">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
          </svg>
        </div>
        <div>
          <span style={{ fontSize: 14, fontWeight: 500, color: "var(--text-primary)" }}>Spotify</span>
          <p style={{ fontSize: 12, color: connected ? "#1DB954" : "var(--text-muted)", marginTop: 2 }}>
            {connected ? "Đã kết nối" : "Chưa kết nối"}
          </p>
        </div>
      </div>
      <button
        onClick={() => setConnected((p) => !p)}
        style={{
          padding: "6px 16px",
          borderRadius: 8,
          border: connected ? "1px solid var(--border-subtle)" : "none",
          background: connected ? "transparent" : "#1DB954",
          color: connected ? "var(--text-secondary)" : "#fff",
          fontSize: 12,
          fontWeight: 600,
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        {connected ? "Ngắt kết nối" : "Kết nối"}
      </button>
    </div>
  );
}
