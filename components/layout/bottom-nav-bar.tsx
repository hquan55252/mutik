"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  HomeIcon,
  FriendsIcon,
  InboxIcon,
  ProfileIcon,
  PlusIcon,
} from "@/components/icons";

export default function BottomNavBar() {
  const pathname = usePathname();
  const [activeTab, setActiveTab] = useState(
    pathname === "/profile" ? "profile" : "home"
  );

  useEffect(() => {
    if (pathname === "/profile") setActiveTab("profile");
    else if (pathname === "/inbox") setActiveTab("inbox");
    else if (pathname === "/search") setActiveTab("search");
    else setActiveTab("home");
  }, [pathname]);

  return (
    <nav
      className="flex md:hidden"
      style={{
        position: "fixed",
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "100%",
        maxWidth: 430,
        zIndex: 100,
        alignItems: "flex-end",
        justifyContent: "space-around",
        paddingBottom: "env(safe-area-inset-bottom, 10px)",
        paddingTop: 10,
        background:
          "linear-gradient(to top, rgba(16, 12, 8, 1) 50%, rgba(16, 12, 8, 0.85) 75%, rgba(16, 12, 8, 0))",
        backdropFilter: "blur(6px)",
      }}
    >
      <Link href="/" className="flex-1 flex justify-center no-underline">
        <NavItem
          icon={<HomeIcon size={24} strokeWidth={activeTab === "home" ? 2.5 : 1.8} />}
          label="Trang chủ"
          isActive={activeTab === "home"}
        />
      </Link>

      <div
        className="flex-1 flex justify-center"
        onClick={() => setActiveTab("friends")}
      >
        <NavItem
          icon={<FriendsIcon size={24} strokeWidth={activeTab === "friends" ? 2.5 : 1.8} />}
          label="Bạn bè"
          isActive={activeTab === "friends"}
        />
      </div>

      <Link href="/upload" className="flex-1 flex justify-center no-underline">
        <CreateButton />
      </Link>

      <Link href="/inbox" className="flex-1 flex justify-center no-underline">
        <NavItem
          icon={<InboxIcon size={24} strokeWidth={activeTab === "inbox" ? 2.5 : 1.8} />}
          label="Hộp thư"
          isActive={activeTab === "inbox"}
        />
      </Link>

      <Link href="/profile" className="flex-1 flex justify-center no-underline">
        <NavItem
          icon={<ProfileIcon size={24} strokeWidth={activeTab === "profile" ? 2.5 : 1.8} />}
          label="Hồ sơ"
          isActive={activeTab === "profile"}
        />
      </Link>
    </nav>
  );
}

function NavItem({
  icon,
  label,
  isActive,
}: {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        cursor: "pointer",
        color: isActive ? "var(--text-primary)" : "var(--text-muted)",
        transition: "color 0.2s",
        padding: "4px 0",
      }}
    >
      <div
        style={{
          transition: "transform 0.2s",
          transform: isActive ? "scale(1.08)" : "scale(1)",
          display: "flex",
        }}
      >
        {icon}
      </div>
      <span
        style={{
          fontSize: 10,
          fontWeight: isActive ? 700 : 500,
          letterSpacing: "0.03em",
        }}
      >
        {label}
      </span>
      {isActive && (
        <div
          style={{
            width: 4,
            height: 4,
            borderRadius: "50%",
            background: "var(--accent-primary)",
            marginTop: -1,
          }}
        />
      )}
    </div>
  );
}

function CreateButton() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        marginTop: -4,
        cursor: "pointer",
        flexShrink: 0,
        padding: "0 8px",
      }}
    >
      <div
        style={{
          position: "relative",
          width: 44,
          height: 30,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "transform 0.15s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.06)")}
        onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 10,
            background: "#00f2fe",
            marginLeft: 5,
            boxShadow: "2px 0 8px rgba(0, 242, 254, 0.3)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 10,
            background: "var(--accent-secondary)",
            marginLeft: -5,
            boxShadow: "-2px 0 8px rgba(232, 180, 138, 0.3)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: 10,
            background: "#f8f9fa",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 1px 4px rgba(0, 0, 0, 0.15)",
          }}
        >
          <PlusIcon size={18} className="text-black" strokeWidth={3} />
        </div>
      </div>
    </div>
  );
}
