"use client";

import DesktopHeader from "@/components/layout/desktop-header";
import DesktopSidebar from "@/components/layout/desktop-sidebar";
import BottomNavBar from "@/components/layout/bottom-nav-bar";

const MOCK_NOTIFICATIONS = [
  { id: "n1", type: "like" as const, user: "@melodylover", avatar: "ML", text: "đã thích bài hát của bạn", song: "Golden Hour", timeAgo: "2 phút trước", read: false },
  { id: "n2", type: "follow" as const, user: "@nightowl_beats", avatar: "NO", text: "đã bắt đầu theo dõi bạn", timeAgo: "15 phút trước", read: false },
  { id: "n3", type: "comment" as const, user: "@chillwave_", avatar: "CW", text: "đã bình luận: \"Bài này hay quá!\"", song: "Coffee for Your Head", timeAgo: "1 giờ trước", read: false },
  { id: "n4", type: "like" as const, user: "@saigon_music", avatar: "SM", text: "đã thích bài hát của bạn", song: "Autumn Leaves", timeAgo: "3 giờ trước", read: true },
  { id: "n5", type: "new_song" as const, user: "@den_vau", avatar: "ĐV", text: "vừa đăng bài hát mới", song: "Lối Nhỏ", timeAgo: "5 giờ trước", read: true },
  { id: "n6", type: "follow" as const, user: "@lofi_girl", avatar: "LG", text: "đã bắt đầu theo dõi bạn", timeAgo: "8 giờ trước", read: true },
  { id: "n7", type: "comment" as const, user: "@vinyl_collector", avatar: "VC", text: "đã bình luận: \"Thêm vào playlist liền\"", song: "Slow Burn", timeAgo: "1 ngày trước", read: true },
  { id: "n8", type: "like" as const, user: "@tlinh", avatar: "TL", text: "và 12 người khác đã thích bài hát", song: "Caramel", timeAgo: "2 ngày trước", read: true },
];

const ICON_MAP: Record<string, string> = {
  like: "favorite",
  follow: "person_add",
  comment: "chat_bubble",
  new_song: "music_note",
};

const COLOR_MAP: Record<string, string> = {
  like: "#E8655A",
  follow: "#C9935A",
  comment: "#4A9EDE",
  new_song: "#1DB954",
};

export default function InboxPage() {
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
            <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)", marginBottom: 24 }}>
              Thông báo
            </h1>

            {/* Unread section */}
            {MOCK_NOTIFICATIONS.some((n) => !n.read) && (
              <div style={{ marginBottom: 24 }}>
                <h3 style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8, paddingLeft: 4 }}>
                  Mới
                </h3>
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {MOCK_NOTIFICATIONS.filter((n) => !n.read).map((n) => (
                    <NotificationRow key={n.id} notification={n} />
                  ))}
                </div>
              </div>
            )}

            {/* Read section */}
            <div>
              <h3 style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8, paddingLeft: 4 }}>
                Trước đó
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {MOCK_NOTIFICATIONS.filter((n) => n.read).map((n) => (
                  <NotificationRow key={n.id} notification={n} />
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
      <BottomNavBar />
    </div>
  );
}

function NotificationRow({
  notification,
}: {
  notification: (typeof MOCK_NOTIFICATIONS)[number];
}) {
  const n = notification;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 12,
        padding: "12px 12px",
        borderRadius: 14,
        cursor: "pointer",
        transition: "background 0.15s",
        background: n.read ? "transparent" : "rgba(201,147,90,0.04)",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = "var(--bg-surface)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = n.read ? "transparent" : "rgba(201,147,90,0.04)"; }}
    >
      {/* Avatar with type indicator */}
      <div style={{ position: "relative", flexShrink: 0 }}>
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            fontWeight: 700,
            color: "var(--bg-primary)",
          }}
        >
          {n.avatar}
        </div>
        <div
          style={{
            position: "absolute",
            bottom: -2,
            right: -2,
            width: 18,
            height: 18,
            borderRadius: "50%",
            background: COLOR_MAP[n.type],
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "2px solid var(--bg-primary)",
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 10, color: "#fff", fontVariationSettings: "'FILL' 1" }}>
            {ICON_MAP[n.type]}
          </span>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 14, color: "var(--text-primary)", lineHeight: 1.45 }}>
          <span style={{ fontWeight: 600 }}>{n.user}</span>{" "}
          {n.text}
        </p>
        {n.song && (
          <p style={{ fontSize: 12, color: "var(--accent-primary)", marginTop: 2 }}>
            {n.song}
          </p>
        )}
        <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
          {n.timeAgo}
        </p>
      </div>

      {/* Unread dot */}
      {!n.read && (
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#C9935A", flexShrink: 0, marginTop: 6 }} />
      )}
    </div>
  );
}
