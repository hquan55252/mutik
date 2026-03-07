"use client";

import { cn } from "@/lib/utils";

export interface TagItem {
  id: string;
  label: string;
  icon?: string;
}

interface TagSelectorProps {
  items: TagItem[];
  selected: string[];
  maxSelect: number;
  onToggle: (id: string) => void;
  className?: string;
}

export function TagSelector({
  items,
  selected,
  maxSelect,
  onToggle,
  className,
}: TagSelectorProps) {
  return (
    <div className={cn("flex flex-wrap gap-2.5", className)}>
      {items.map((item) => {
        const isSelected = selected.includes(item.id);
        const atLimit = selected.length >= maxSelect;

        return (
          <button
            key={item.id}
            onClick={() => {
              if (isSelected || !atLimit) onToggle(item.id);
            }}
            className={cn(
              "flex items-center gap-1.5",
              "transition-all duration-200",
              "active:scale-95 sm:hover:scale-[1.04]"
            )}
            style={{
              padding: "8px 16px",
              borderRadius: 9999,
              fontSize: 14,
              fontWeight: 500,
              background: isSelected ? "#C9935A" : "#2C1F14",
              color: isSelected ? "#100C08" : "#FAF3EC",
              border: isSelected
                ? "1px solid #C9935A"
                : "1px solid rgba(201, 147, 90, 0.3)",
              boxShadow: isSelected
                ? "0 0 12px rgba(201, 147, 90, 0.3)"
                : "none",
              cursor: !isSelected && atLimit ? "default" : "pointer",
            }}
          >
            {item.icon && (
              <span
                className="material-symbols-outlined align-middle leading-none"
                style={{
                  fontSize: 16,
                  color: isSelected ? "#100C08" : "#C9935A",
                  fontVariationSettings: "'FILL' 1",
                }}
              >
                {item.icon}
              </span>
            )}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
