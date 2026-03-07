"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { saveUserPreferences } from "@/services/user";

const MOODS = [
  { id: "Chill", label: "Chill", icon: "self_improvement" },
  { id: "Sôi động", label: "Sôi động", icon: "celebration" },
  { id: "Tập trung", label: "Tập trung", icon: "psychology" },
  { id: "Buồn", label: "Buồn", icon: "water_drop" },
  { id: "Lãng mạn", label: "Lãng mạn", icon: "favorite" },
  { id: "Quyết tâm", label: "Quyết tâm", icon: "fitness_center" },
  { id: "Thư giãn", label: "Thư giãn", icon: "spa" },
  { id: "Night Drive", label: "Night Drive", icon: "directions_car" },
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
        <div className="fixed inset-0 z-[120] flex items-center justify-center pointer-events-none p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#100C08]/90 pointer-events-auto"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="bg-[#1E1610] rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl flex flex-col h-[85vh] max-h-[700px] relative pointer-events-auto"
          >
            {/* Title */}
            <div className="px-6 pt-8 pb-4 text-center shrink-0">
              <h1
                className="text-3xl font-bold text-[#FAF3EC] mb-2"
                style={{ fontFamily: "var(--font-playfair)" }}
              >
                Gu của bạn?
              </h1>
              <p className="text-sm text-[#A08060] leading-relaxed px-2">
                Chọn tối đa 3 thẻ mỗi loại để Mutik gợi ý nhạc chuẩn nhất cho bạn.
              </p>
            </div>

            {/* Scrollable Content */}
            <div
              className="flex-1 overflow-y-auto px-6 pb-28 space-y-8"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {/* Moods */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-[#A08060]">Tâm trạng</h2>
                  <div className="bg-[#2C1F14] border border-[#C9935A]/30 text-[#C9935A] px-3 py-1 rounded-full text-xs font-medium">
                    {selectedMoods.length}/3
                  </div>
                </div>
                {/* 2-column grid layout to match reference */}
                <div className="grid grid-cols-2 gap-3">
                  {MOODS.map((mood) => {
                    const isSelected = selectedMoods.includes(mood.id);
                    return (
                      <button
                        key={mood.id}
                        onClick={() => toggleSelection(mood.id, selectedMoods, setSelectedMoods)}
                        className={`px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 flex items-center justify-center gap-1.5 ${
                          isSelected
                            ? "bg-[#C9935A] border border-[#C9935A] text-[#100C08] shadow-[0_0_12px_rgba(201,147,90,0.4)]"
                            : "bg-[#2C1F14] border border-[#C9935A]/30 text-[#FAF3EC] hover:border-[#E8B48A] hover:text-[#E8B48A] hover:shadow-[0_0_8px_rgba(232,180,138,0.3)]"
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined align-middle ${
                            isSelected ? "text-[#100C08]" : "text-[#C9935A]"
                          }`}
                          style={{ fontSize: "18px", fontVariationSettings: "'FILL' 1" }}
                        >
                          {mood.icon}
                        </span>
                        {mood.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Genres */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-[#A08060]">Thể loại yêu thích</h2>
                  <div className="bg-[#2C1F14] border border-[#C9935A]/30 text-[#C9935A] px-3 py-1 rounded-full text-xs font-medium">
                    {selectedGenres.length}/3
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  {GENRES.map((genre) => {
                    const isSelected = selectedGenres.includes(genre);
                    return (
                      <button
                        key={genre}
                        onClick={() => toggleSelection(genre, selectedGenres, setSelectedGenres)}
                        className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200 ${
                          isSelected
                            ? "bg-[#C9935A] border border-[#C9935A] text-[#100C08] shadow-[0_0_12px_rgba(201,147,90,0.4)]"
                            : "bg-[#2C1F14] border border-[#C9935A]/30 text-[#FAF3EC] hover:border-[#E8B48A] hover:text-[#E8B48A] hover:shadow-[0_0_8px_rgba(232,180,138,0.3)]"
                        }`}
                      >
                        {genre}
                      </button>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Bottom Button — absolute with gradient fade */}
            <div className="p-6 shrink-0 bg-gradient-to-t from-[#1E1610] via-[#1E1610] to-transparent absolute bottom-0 w-full rounded-b-3xl">
              <button
                disabled={!isValid || isSaving}
                onClick={handleSave}
                className={`w-full py-4 rounded-2xl font-semibold text-lg transition-all duration-200 shadow-lg focus:outline-none focus:ring-2 focus:ring-[#C9935A] focus:ring-offset-2 focus:ring-offset-[#1E1610] ${
                  isValid
                    ? "bg-[#C9935A] text-[#100C08] hover:scale-[1.02] active:scale-[0.98]"
                    : "bg-[#C9935A]/50 text-[#100C08]/70 cursor-not-allowed"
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
