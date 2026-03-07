"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Avatar from "@/components/ui/avatar";
import { useAsync } from "@/hooks/use-async";
import ErrorState from "@/components/ui/error-state";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// TODO: Replace with real updateProfile API call when backend is ready
async function updateProfileMock(_data: { displayName: string; bio: string }): Promise<{ success: boolean }> {
  await new Promise((r) => setTimeout(r, 800));
  return { success: true };
}

export default function EditProfileModal({ isOpen, onClose }: EditProfileModalProps) {
  const [displayName, setDisplayName] = useState("@jvke_official");
  const [bio, setBio] = useState("Pop Music Lover");

  const saveOp = useAsync(updateProfileMock);

  const handleSave = async () => {
    const result = await saveOp.execute({ displayName, bio });
    if (result?.success) onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 200 }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            style={{
              position: "fixed",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              width: "calc(100% - 32px)",
              maxWidth: 420,
              zIndex: 201,
              borderRadius: 20,
              background: "#1E1610",
              border: "1px solid rgba(201,147,90,0.15)",
              boxShadow: "0 12px 48px rgba(0,0,0,0.7)",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 20px", borderBottom: "1px solid rgba(201,147,90,0.1)" }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: "#FAF3EC" }}>Sửa hồ sơ</h2>
              <button
                onClick={onClose}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#A08060", display: "flex" }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 22 }}>close</span>
              </button>
            </div>

            <div style={{ padding: "24px 20px" }}>
              {/* Avatar */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: 28 }}>
                <Avatar initials="JV" size={80} />
                <button
                  style={{
                    marginTop: 12,
                    background: "none",
                    border: "none",
                    color: "#C9935A",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Đổi ảnh đại diện
                </button>
              </div>

              {/* Fields */}
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <ProfileField
                  label="Tên hiển thị"
                  value={displayName}
                  onChange={setDisplayName}
                />
                <ProfileField
                  label="Tiểu sử"
                  value={bio}
                  onChange={setBio}
                  multiline
                />
              </div>
            </div>

            {/* Footer */}
            <div style={{ padding: "16px 20px", borderTop: "1px solid rgba(201,147,90,0.1)" }}>
              {saveOp.isError && (
                <div style={{ marginBottom: 10 }}>
                  <ErrorState variant="generic" compact onRetry={handleSave} />
                </div>
              )}
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button
                  onClick={onClose}
                  style={{
                    height: 40,
                    padding: "0 20px",
                    borderRadius: 10,
                    border: "1px solid rgba(201,147,90,0.2)",
                    background: "transparent",
                    color: "#FAF3EC",
                    fontSize: 14,
                    fontWeight: 500,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  Hủy
                </button>
                <button
                  onClick={handleSave}
                  disabled={saveOp.isLoading}
                  style={{
                    height: 40,
                    padding: "0 24px",
                    borderRadius: 10,
                    border: "none",
                    background: "#C9935A",
                    color: "#100C08",
                    fontSize: 14,
                    fontWeight: 600,
                    cursor: saveOp.isLoading ? "not-allowed" : "pointer",
                    opacity: saveOp.isLoading ? 0.6 : 1,
                    fontFamily: "inherit",
                    transition: "opacity 0.15s",
                  }}
                >
                  {saveOp.isLoading ? "Đang lưu..." : "Lưu"}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function ProfileField({
  label,
  value,
  onChange,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
}) {
  const common = {
    width: "100%",
    borderRadius: 12,
    border: "1px solid rgba(201,147,90,0.2)",
    background: "#2C1F14",
    padding: "10px 14px",
    fontSize: 14,
    color: "#FAF3EC",
    outline: "none",
    fontFamily: "inherit",
    transition: "border-color 0.15s",
  } as const;

  return (
    <div>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#A08060", marginBottom: 6 }}>
        {label}
      </label>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          style={{ ...common, resize: "none" }}
          onFocus={(e) => { e.currentTarget.style.borderColor = "#C9935A"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(201,147,90,0.2)"; }}
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={common}
          onFocus={(e) => { e.currentTarget.style.borderColor = "#C9935A"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "rgba(201,147,90,0.2)"; }}
        />
      )}
    </div>
  );
}
