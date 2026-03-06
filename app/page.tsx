"use client";

import { useState } from "react";
import SwipeFeed from "@/components/feed/SwipeFeed";
import BottomNavBar from "@/components/ui/BottomNavBar";
import DesktopHeader from "@/components/layout/DesktopHeader";
import DesktopSidebar from "@/components/layout/DesktopSidebar";
import OnboardingModal from "@/components/ui/OnboardingModal";

export default function Home() {
  const [showOnboarding, setShowOnboarding] = useState(true); // Default true for mock demonstration

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden bg-[var(--bg-primary)]">
      {/* ── Desktop Header ── */}
      <DesktopHeader />

      <div className="flex flex-1 overflow-hidden md:pt-[60px]">
        {/* ── Desktop Sidebar ── */}
        <DesktopSidebar />

        {/* ── Main Content Area ── */}
        <main className="flex-1 flex justify-center items-center w-full relative md:ml-[240px]">
          {/* Feed Container - Full on mobile, centered 9:16 card on desktop */}
          <div className="relative w-full h-full md:w-[420px] md:h-[calc(100vh-120px)] md:my-auto md:rounded-2xl md:overflow-hidden md:shadow-[0_0_40px_rgba(0,0,0,0.8)] md:border md:border-[var(--border-muted)] bg-black transition-all">
            <SwipeFeed />
            
            {/* Absolute overlay for mobile/feed bounded modals */}
            <OnboardingModal isOpen={showOnboarding} onComplete={() => setShowOnboarding(false)} />
          </div>
        </main>
      </div>

      {/* ── Mobile Bottom Nav ── */}
      <BottomNavBar />
    </div>
  );
}
