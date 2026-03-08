"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { TagSelector } from "@/components/ui/tag-selector";
import { saveUserPreferences } from "@/services/user";
import { usePreferencesStore } from "@/stores/preferences";
import { useAsync } from "@/hooks/use-async";
import ErrorState from "@/components/ui/error-state";
import { MOODS, GENRES, MAX_SELECTIONS } from "../constants";
import type { OnboardingModalProps } from "../types";
import { useAuthStore } from "@/stores/auth";

const genreTags = GENRES.map((g) => ({ id: g, label: g }));

export default function OnboardingModal({
  isOpen,
}: OnboardingModalProps) {
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  const toggle = (
    id: string,
    list: string[],
    set: (v: string[]) => void
  ) => {
    set(list.includes(id) ? list.filter((i) => i !== id) : [...list, id]);
  };

  const saveForUser = usePreferencesStore((s) => s.saveForUser);
  const user = useAuthStore((s) => s.user);

  // Preferences are persisted locally via zustand/persist
  const saveOp = useAsync(saveUserPreferences);

  const handleSave = async () => {
    if (!selectedMoods.length || !selectedGenres.length || !user) return;
    const result = await saveOp.execute(selectedMoods, selectedGenres);
    if (result) {
      saveForUser(user.id, selectedMoods, selectedGenres);
    }
  };

  const isValid = selectedMoods.length > 0 && selectedGenres.length > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ position: "absolute", inset: 0, background: "rgba(16, 12, 8, 0.9)" }}
          />

          {/* Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="relative z-10 flex flex-col w-[92vw] max-w-[390px]"
            style={{
              maxHeight: "min(88vh, 720px)",
              borderRadius: 28,
              overflow: "hidden",
              background: "#1E1610",
              boxShadow: "0 8px 60px rgba(0, 0, 0, 0.7)",
            }}
          >
            {/* Header */}
            <div
              className="shrink-0 text-center"
              style={{ padding: "40px 28px 20px" }}
            >
              <h1
                style={{
                  fontFamily: "var(--font-playfair)",
                  fontSize: 32,
                  fontWeight: 700,
                  lineHeight: 1.15,
                  color: "#FAF3EC",
                  marginBottom: 10,
                }}
              >
                Gu của bạn?
              </h1>
              <p
                style={{
                  fontSize: 13,
                  lineHeight: 1.6,
                  color: "#A08060",
                  maxWidth: 260,
                  margin: "0 auto",
                }}
              >
                Chọn tối đa 3 thẻ mỗi loại để Mutik gợi ý nhạc chuẩn nhất
                cho bạn.
              </p>
            </div>

            {/* Scrollable content */}
            <div
              className="flex-1 min-h-0 overflow-y-auto"
              style={{
                padding: "0 28px 112px",
                scrollbarWidth: "none",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
                <PreferenceSection
                  title="Tâm trạng"
                  count={selectedMoods.length}
                  max={MAX_SELECTIONS}
                >
                  <TagSelector
                    items={MOODS}
                    selected={selectedMoods}
                    maxSelect={MAX_SELECTIONS}
                    onToggle={(id) =>
                      toggle(id, selectedMoods, setSelectedMoods)
                    }
                  />
                </PreferenceSection>

                <PreferenceSection
                  title="Thể loại yêu thích"
                  count={selectedGenres.length}
                  max={MAX_SELECTIONS}
                >
                  <TagSelector
                    items={genreTags}
                    selected={selectedGenres}
                    maxSelect={MAX_SELECTIONS}
                    onToggle={(id) =>
                      toggle(id, selectedGenres, setSelectedGenres)
                    }
                  />
                </PreferenceSection>
              </div>
            </div>

            {/* CTA */}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                padding: "56px 28px 28px",
                borderRadius: "0 0 28px 28px",
                background:
                  "linear-gradient(to top, #1E1610 55%, transparent)",
              }}
            >
              {saveOp.isError && (
                <div style={{ marginBottom: 12 }}>
                  <ErrorState variant="generic" compact onRetry={handleSave} />
                </div>
              )}
              <button
                disabled={!isValid || saveOp.isLoading}
                onClick={handleSave}
                className={cn(
                  "transition-all duration-200",
                  isValid
                    ? "sm:hover:scale-[1.02] active:scale-[0.98]"
                    : "cursor-not-allowed"
                )}
                style={{
                  width: "100%",
                  height: 54,
                  borderRadius: 16,
                  border: "none",
                  background: "#C9935A",
                  color: "#100C08",
                  fontSize: 17,
                  fontWeight: 600,
                  opacity: isValid ? 1 : 0.45,
                  boxShadow: isValid
                    ? "0 4px 20px rgba(201, 147, 90, 0.3)"
                    : "none",
                  cursor: isValid ? "pointer" : "not-allowed",
                }}
              >
                {saveOp.isLoading ? "Đang lưu..." : "Bắt đầu khám phá"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function PreferenceSection({
  title,
  count,
  max,
  children,
}: {
  title: string;
  count: number;
  max: number;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="flex items-center justify-between" style={{ marginBottom: 14 }}>
        <h2
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: "#A08060",
          }}
        >
          {title}
        </h2>
        <span
          style={{
            padding: "2px 10px",
            borderRadius: 9999,
            fontSize: 12,
            fontWeight: 500,
            color: "#C9935A",
            background: "#2C1F14",
            border: "1px solid rgba(201, 147, 90, 0.3)",
          }}
        >
          {count}/{max}
        </span>
      </div>
      {children}
    </section>
  );
}
