"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useToastStore } from "@/stores/toast";

const BG: Record<string, string> = {
  success: "rgba(40, 28, 18, 0.95)",
  error: "rgba(40, 10, 10, 0.95)",
  info: "rgba(18, 18, 28, 0.95)",
};

const BORDER: Record<string, string> = {
  success: "rgba(201, 147, 90, 0.35)",
  error: "rgba(232, 101, 90, 0.35)",
  info: "rgba(74, 158, 222, 0.35)",
};

export default function ToastContainer() {
  const { toasts, dismiss } = useToastStore();

  return (
    <div
      style={{
        position: "fixed",
        bottom: 80,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        alignItems: "center",
        pointerEvents: "none",
      }}
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.94 }}
            transition={{ type: "spring", damping: 22, stiffness: 280 }}
            onClick={() => dismiss(t.id)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 18px",
              borderRadius: 14,
              background: BG[t.type],
              border: `1px solid ${BORDER[t.type]}`,
              boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
              backdropFilter: "blur(12px)",
              pointerEvents: "auto",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            {t.icon && (
              <span
                className="material-symbols-outlined"
                style={{
                  fontSize: 18,
                  color: t.type === "error" ? "#E8655A" : t.type === "info" ? "#4A9EDE" : "#C9935A",
                  fontVariationSettings: "'FILL' 1",
                }}
              >
                {t.icon}
              </span>
            )}
            <span style={{ fontSize: 14, fontWeight: 500, color: "#FAF3EC" }}>
              {t.message}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
