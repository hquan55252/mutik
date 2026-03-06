"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { saveUserPreferences } from "@/services/user";

const MOODS = ["Chill", "Sôi động", "Tập trung", "Buồn", "Lãng mạn", "Quyết tâm", "Thư giãn", "Night Drive"];
const GENRES = ["Pop", "Indie", "Rap/Hip-hop", "R&B", "EDM", "Lo-Fi", "Acoustic", "Rock"];

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: () => void;
}

export default function OnboardingModal({ isOpen, onComplete }: OnboardingModalProps) {
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const toggleSelection = (item: string, list: string[], setList: (val: string[]) => void) => {
    if (list.includes(item)) {
      setList(list.filter((i) => i !== item));
    } else {
      if (list.length < 3) {
        setList([...list, item]);
      }
    }
  };

  const handleSave = async () => {
    if (selectedMoods.length === 0 || selectedGenres.length === 0) return;
    setIsSaving(true);
    await saveUserPreferences(selectedMoods, selectedGenres);
    setIsSaving(false);
    onComplete();
  };

  const isValid = selectedMoods.length > 0 && selectedGenres.length > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex items-end md:items-center justify-center pointer-events-none">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md pointer-events-auto"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="w-full max-w-md bg-gradient-to-b from-[var(--bg-surface)] to-[var(--bg-primary)] md:rounded-[32px] rounded-t-[32px] border-t md:border border-[var(--border-subtle)] px-6 py-10 md:p-10 shadow-[0_-20px_50px_rgba(0,0,0,0.6)] pointer-events-auto relative max-h-[90vh] overflow-y-auto flex flex-col"
          >
            {/* Handle bar for bottom sheet look on mobile */}
            <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto absolute top-4 left-1/2 -translate-x-1/2 md:hidden" />

            <div className="text-center mt-2 mb-10">
              <h2 className="font-display font-bold text-4xl tracking-wide text-[var(--accent-primary)] mb-3">
                Gu của bạn?
              </h2>
              <p className="text-white/70 text-[15px] leading-relaxed px-4">
                Chọn tối đa 3 thẻ mỗi loại để Mutik gợi ý nhạc chuẩn nhất cho bạn.
              </p>
            </div>

            {/* Moods Section */}
            <div className="mb-10">
              <h3 className="font-semibold text-lg text-[var(--text-primary)] mb-4 flex justify-between items-end px-1">
                <span>Tâm trạng</span>
                <span className="text-sm font-normal text-white/50 bg-[var(--bg-card)] px-3 py-1 rounded-full border border-[var(--border-subtle)]">
                  {selectedMoods.length}/3
                </span>
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {MOODS.map((mood) => {
                  const isSelected = selectedMoods.includes(mood);
                  return (
                    <button
                      key={mood}
                      onClick={() => toggleSelection(mood, selectedMoods, setSelectedMoods)}
                      className={`px-5 py-2.5 rounded-full text-[15px] font-medium transition-all duration-300 ${
                        isSelected
                          ? "bg-[var(--accent-primary)] text-[var(--bg-primary)] shadow-[0_4px_15px_rgba(201,147,90,0.4)] scale-105"
                          : "bg-[var(--bg-card)] text-white/70 border border-[var(--border-subtle)] hover:border-white/20 hover:text-white hover:bg-[var(--bg-surface)] active:scale-95"
                      }`}
                    >
                      {mood}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Genres Section */}
            <div className="mb-12">
              <h3 className="font-semibold text-lg text-[var(--text-primary)] mb-4 flex justify-between items-end px-1">
                <span>Thể loại yêu thích</span>
                <span className="text-sm font-normal text-white/50 bg-[var(--bg-card)] px-3 py-1 rounded-full border border-[var(--border-subtle)]">
                  {selectedGenres.length}/3
                </span>
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {GENRES.map((genre) => {
                  const isSelected = selectedGenres.includes(genre);
                  return (
                    <button
                      key={genre}
                      onClick={() => toggleSelection(genre, selectedGenres, setSelectedGenres)}
                      className={`px-5 py-2.5 rounded-full text-[15px] font-medium transition-all duration-300 ${
                        isSelected
                          ? "bg-[var(--accent-secondary)] text-[var(--bg-primary)] shadow-[0_4px_15px_rgba(232,180,138,0.4)] scale-105"
                          : "bg-[var(--bg-card)] text-white/70 border border-[var(--border-subtle)] hover:border-white/20 hover:text-white hover:bg-[var(--bg-surface)] active:scale-95"
                      }`}
                    >
                      {genre}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Action Button */}
            <div className="mt-auto px-1">
              <button
                disabled={!isValid || isSaving}
                onClick={handleSave}
                className={`w-full py-4.5 rounded-2xl font-bold text-lg transition-all duration-300 ${
                  isValid
                    ? "bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] text-[var(--bg-primary)] shadow-[0_8px_25px_rgba(201,147,90,0.3)] hover:shadow-[0_12px_30px_rgba(201,147,90,0.4)] hover:opacity-95 active:scale-[0.98] active:shadow-[0_4px_15px_rgba(201,147,90,0.3)] translate-y-0"
                    : "bg-[var(--bg-card)] text-white/40 cursor-not-allowed border border-[var(--border-subtle)] opacity-60"
                }`}
                style={isValid ? { minHeight: "60px" } : { minHeight: "60px" }}
              >
                {isSaving ? "Đang lưu..." : "Bắt đầu khám phá"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
