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
  const [activeTab, setActiveTab] = useState(pathname === "/profile" ? "profile" : "home");

  // Sync state if pathname changes externally
  useEffect(() => {
    setActiveTab(pathname === "/profile" ? "profile" : "home");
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
        maxWidth: "430px",
        zIndex: 100,
        alignItems: "center",
        justifyContent: "space-around",
        paddingBottom: "env(safe-area-inset-bottom, 8px)",
        paddingTop: "8px",
        background: "linear-gradient(to top, rgba(16, 12, 8, 1) 40%, rgba(16, 12, 8, 0.8) 80%, rgba(16, 12, 8, 0))",
        backdropFilter: "blur(4px)",
      }}
    >
      <Link href="/" className="flex-1 flex justify-center">
        <NavItem
          icon={<HomeIcon size={26} strokeWidth={activeTab === "home" ? 2.5 : 2} />}
          label="Trang chủ"
          isActive={activeTab === "home"}
          activeColor="var(--text-primary)"
          inactiveColor="var(--text-muted)"
        />
      </Link>

      <div className="flex-1 flex justify-center" onClick={() => setActiveTab("friends")}>
        <NavItem
          icon={<FriendsIcon size={26} strokeWidth={activeTab === "friends" ? 2.5 : 2} />}
          label="Bạn bè"
          isActive={activeTab === "friends"}
          activeColor="var(--text-primary)"
          inactiveColor="var(--text-muted)"
        />
      </div>

      <CreateButton />

      <div className="flex-1 flex justify-center" onClick={() => setActiveTab("inbox")}>
        <NavItem
          icon={<InboxIcon size={26} strokeWidth={activeTab === "inbox" ? 2.5 : 2} />}
          label="Hộp thư"
          isActive={activeTab === "inbox"}
          activeColor="var(--text-primary)"
          inactiveColor="var(--text-muted)"
        />
      </div>

      <Link href="/profile" className="flex-1 flex justify-center">
        <NavItem
          icon={<ProfileIcon size={26} strokeWidth={activeTab === "profile" ? 2.5 : 2} />}
          label="Hồ sơ"
          isActive={activeTab === "profile"}
          activeColor="var(--text-primary)"
          inactiveColor="var(--text-muted)"
        />
      </Link>
    </nav>
  );
}

// ─── Helper Components ─────────────────────────────────────────

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  activeColor: string;
  inactiveColor: string;
}

function NavItem({ icon, label, isActive, activeColor, inactiveColor }: NavItemProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors duration-200 ${
        isActive ? "" : "hover:opacity-80"
      }`}
      style={{
        color: isActive ? activeColor : inactiveColor,
      }}
    >
      {/* Icon Wrapper */}
      <div className={`transition-transform duration-200 ${isActive ? "scale-105" : "scale-100"}`}>
        {icon}
      </div>
      
      {/* Label */}
      <span
        style={{ fontSize: "10px", fontWeight: isActive ? 700 : 500 }}
        className="tracking-wide"
      >
        {label}
      </span>
    </div>
  );
}

function CreateButton() {
  return (
    <div className="flex flex-col items-center justify-center -mt-2 mx-2 cursor-pointer group flex-shrink-0">
      <div className="relative w-[48px] h-[32px] flex items-center justify-center transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
        {/* Layered rounded rect effect */}
        <div className="absolute inset-0 bg-[#00f2fe] rounded-[10px] ml-1.5 shadow-[2px_0_8px_rgba(0,242,254,0.4)]" />
        <div className="absolute inset-0 bg-[var(--accent-secondary)] rounded-[10px] -ml-1.5 shadow-[-2px_0_8px_rgba(232,180,138,0.4)]" />
        
        {/* Main white button */}
        <div className="absolute inset-0 bg-[#f8f9fa] rounded-[10px] flex items-center justify-center shadow-sm">
          <PlusIcon size={20} className="text-black" strokeWidth={3} />
        </div>
      </div>
    </div>
  );
}
