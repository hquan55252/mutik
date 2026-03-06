interface AvatarProps {
  initials: string;
  size?: number;
  showBadge?: boolean;
  gradientColors?: string[];
  className?: string;
}

export default function Avatar({
  initials,
  size = 48,
  showBadge = false,
  gradientColors = ["var(--accent-primary)", "var(--accent-secondary)"],
  className = ""
}: AvatarProps) {
  const bg = `linear-gradient(135deg, ${gradientColors.join(", ")})`;

  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      {/* Avatar circle */}
      <div
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          background: bg,
          border: "2px solid var(--text-primary)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "var(--font-display)",
          fontWeight: 600,
          fontSize: size * 0.3,
          color: "var(--text-primary)",
          letterSpacing: "0.02em",
          userSelect: "none",
        }}
      >
        {initials}
      </div>

      {/* Follow badge */}
      {showBadge && (
        <div
          style={{
            position: "absolute",
            bottom: -6,
            left: "50%",
            transform: "translateX(-50%)",
            width: 20,
            height: 20,
            borderRadius: "50%",
            background: "var(--accent-primary)",
            border: "2px solid var(--bg-primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            fontWeight: 700,
            color: "var(--text-primary)",
            lineHeight: 1,
          }}
        >
          +
        </div>
      )}
    </div>
  );
}
