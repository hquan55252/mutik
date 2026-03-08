"use client";

import { useState } from "react";
import SwipeFeed from "@/features/feed/components/swipe-feed";
import BottomNavBar from "@/components/layout/bottom-nav-bar";
import DesktopHeader from "@/components/layout/desktop-header";
import DesktopSidebar from "@/components/layout/desktop-sidebar";
import OnboardingModal from "@/features/onboarding/components/onboarding-modal";
import { useFeedStore } from "@/stores/feed";
import { usePreferencesStore } from "@/stores/preferences";
import { useAuthStore } from "@/stores/auth";

export default function Home() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasCompletedForUser = usePreferencesStore((s) => s.hasCompletedForUser);
  
  // Show onboarding strictly if user is authenticated and hasn't completed it yet
  const showOnboarding = Boolean(isAuthenticated && user && !hasCompletedForUser(user.id));

  const { feedType } = useFeedStore();

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden bg-[var(--bg-primary)]">
      <DesktopHeader />

      <div className="flex flex-1 overflow-hidden md:pt-[60px]">
        <DesktopSidebar />

        <main
          className="flex-1 flex justify-center items-center w-full relative md:ml-[240px]"
          style={{ background: "var(--bg-primary)" }}
        >
          <div
            className="relative w-full h-full md:rounded-2xl md:overflow-hidden"
            style={{
              maxWidth: 480,
              height: "100%",
              boxShadow: "0 0 80px rgba(0, 0, 0, 0.7)",
              background: "#000",
            }}
          >
            <SwipeFeed feedType={feedType} />
            <OnboardingModal isOpen={showOnboarding} />
          </div>
        </main>
      </div>

      <BottomNavBar />
    </div>
  );
}
