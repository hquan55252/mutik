"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { saveUserPreferences } from "@/services/user";

const MOODS = [
  { id: "Chill", label: "Chill", emoji: "🧘" },
  { id: "Sôi động", label: "Sôi động", emoji: "🎉" },
  { id: "Tập trung", label: "Tập trung", emoji: "🧠" },
  { id: "Buồn", label: "Buồn", emoji: "💧" },
  { id: "Lãng mạn", label: "Lãng mạn", emoji: "🤎" },
  { id: "Quyết tâm", label: "Quyết tâm", emoji: "🏹" },
  { id: "Thư giãn", label: "Thư giãn", emoji: "🌿" },
  { id: "Night Drive", label: "Night Drive", emoji: "🚘" },
];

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
    } else if (list.length < 3) {
      setList([...list, item]);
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
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="relative bg-[#181310] rounded-3xl w-full max-w-sm flex flex-col h-[85vh] max-h-[700px] overflow-hidden shadow-2xl"
          >
            <div className="px-6 pt-8 pb-4 text-center shrink-0">
              <h1
                className="text-4xl font-bold text-[#F4EDE4] mb-2"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                Gu của bạn?
              </h1>
              <p className="text-sm text-[#9B8C7E] leading-relaxed px-2">
                Chọn tối đa 3 thẻ mỗi loại để Mutik gợi ý nhạc chuẩn nhất cho bạn.
              </p>
            </div>

            <div
              className="flex-1 overflow-y-auto px-6 pb-28 space-y-8"
              style={{ scrollbarWidth: "none" }}
            >
              {/* Tâm trạng */}
              <section>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-semibold text-xl text-[#C4A98D]">Tâm trạng</h2>
                  <span className="border border-[#45372B] rounded-full px-3 py-1 text-sm text-[#9B8C7E]">
                    {selectedMoods.length}/3
                  </span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {MOODS.map((mood) => {
                    const isSelected = selectedMoods.includes(mood.id);
                    return (
                      <button
                        key={mood.id}
                        onClick={() => toggleSelection(mood.id, selectedMoods, setSelectedMoods)}
                        className={`px-4 py-2 rounded-full font-medium text-sm transition-all duration-200 hover:scale-105 flex items-center gap-1.5 ${
                          isSelected
                            ? "bg-[#D4A373] border border-[#D4A373] text-[#181310] shadow-[0_0_16px_rgba(212,163,115,0.35)]"
                            : "bg-[#282019] border border-[#3D3126] text-[#E8D9C8]"
                        }`}
                      >
                        <span className="text-base leading-none">{mood.emoji}</span>
                        {mood.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Thể loại yêu thích */}
              <section>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-semibold text-xl text-[#C4A98D]">Thể loại yêu thích</h2>
                  <span className="border border-[#45372B] rounded-full px-3 py-1 text-sm text-[#9B8C7E]">
                    {selectedGenres.length}/3
                  </span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {GENRES.map((genre) => {
                    const isSelected = selectedGenres.includes(genre);
                    return (
                      <button
                        key={genre}
                        onClick={() => toggleSelection(genre, selectedGenres, setSelectedGenres)}
                        className={`px-4 py-2 rounded-full font-medium text-sm transition-all duration-200 hover:scale-105 ${
                          isSelected
                            ? "bg-[#D4A373] border border-[#D4A373] text-[#181310] shadow-[0_0_16px_rgba(212,163,115,0.35)]"
                            : "bg-[#282019] border border-[#3D3126] text-[#E8D9C8]"
                        }`}
                      >
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* CTA */}
            <div className="absolute bottom-0 w-full p-6 rounded-b-3xl bg-gradient-to-t from-[#181310] via-[#181310] to-transparent">
              <button
                disabled={!isValid || isSaving}
                onClick={handleSave}
                className={`w-full py-4 rounded-2xl font-bold text-lg transition-all duration-200 bg-[#D4A373] text-[#181310] ${
                  isValid
                    ? "hover:scale-[1.02] active:scale-[0.98] shadow-lg"
                    : "opacity-50 cursor-not-allowed"
                }`}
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
