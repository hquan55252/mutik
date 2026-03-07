"use client";

import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: string;
  style?: React.CSSProperties;
}

export function Skeleton({ className, style }: SkeletonProps) {
  return (
    <div
      className={cn("animate-pulse rounded-lg", className)}
      style={{
        background: "linear-gradient(90deg, rgba(201,147,90,0.06) 25%, rgba(201,147,90,0.12) 50%, rgba(201,147,90,0.06) 75%)",
        backgroundSize: "200% 100%",
        animation: "skeleton-shimmer 1.6s infinite",
        ...style,
      }}
    />
  );
}

export function SongCardSkeleton() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 12px" }}>
      <Skeleton style={{ width: 48, height: 48, borderRadius: 12, flexShrink: 0 }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
        <Skeleton style={{ height: 14, width: "65%", borderRadius: 6 }} />
        <Skeleton style={{ height: 11, width: "45%", borderRadius: 6 }} />
      </div>
    </div>
  );
}

export function FeedSkeleton() {
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24 }}>
      <Skeleton style={{ width: 180, height: 180, borderRadius: "50%" }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "center", width: "80%" }}>
        <Skeleton style={{ height: 16, width: "70%", borderRadius: 8 }} />
        <Skeleton style={{ height: 13, width: "50%", borderRadius: 6 }} />
      </div>
    </div>
  );
}

export function ProfileSkeleton() {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: 24 }}>
      <Skeleton style={{ width: 96, height: 96, borderRadius: "50%" }} />
      <Skeleton style={{ height: 20, width: 140, borderRadius: 8 }} />
      <Skeleton style={{ height: 14, width: 100, borderRadius: 6 }} />
      <div style={{ display: "flex", gap: 32, marginTop: 8 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <Skeleton style={{ height: 18, width: 40, borderRadius: 6 }} />
            <Skeleton style={{ height: 11, width: 56, borderRadius: 6 }} />
          </div>
        ))}
      </div>
    </div>
  );
}
