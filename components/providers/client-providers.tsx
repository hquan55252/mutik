"use client";

import MiniPlayer from "@/components/layout/mini-player";
import ToastContainer from "@/components/ui/toast";
import PlaybackBridge from "./playback-bridge";

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PlaybackBridge />
      {children}
      <MiniPlayer />
      <ToastContainer />
    </>
  );
}
