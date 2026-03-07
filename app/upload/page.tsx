"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import DesktopHeader from "@/components/layout/desktop-header";
import DesktopSidebar from "@/components/layout/desktop-sidebar";
import BottomNavBar from "@/components/layout/bottom-nav-bar";
import { TagSelector, type TagItem } from "@/components/ui/tag-selector";

const GENRE_OPTIONS: TagItem[] = [
  { id: "Pop", label: "Pop" },
  { id: "Lo-fi", label: "Lo-fi" },
  { id: "Acoustic", label: "Acoustic" },
  { id: "Jazz", label: "Jazz" },
  { id: "Indie", label: "Indie" },
  { id: "Country", label: "Country" },
  { id: "R&B", label: "R&B" },
  { id: "Hip-hop", label: "Hip-hop" },
  { id: "Electronic", label: "Electronic" },
  { id: "Classical", label: "Classical" },
];

export default function UploadPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [caption, setCaption] = useState("");
  const [genres, setGenres] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);

  const isValid = title.trim() && artist.trim() && genres.length > 0;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setFileName(file.name);
  };

  const handleUpload = async () => {
    if (!isValid) return;
    setUploading(true);
    await new Promise((r) => setTimeout(r, 1500));
    setUploading(false);
    setDone(true);
    setTimeout(() => router.push("/"), 2000);
  };

  const handleGenreToggle = (id: string) => {
    setGenres((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full overflow-hidden bg-[var(--bg-primary)]">
      <DesktopHeader />
      <div className="flex flex-1 overflow-hidden md:pt-[60px]">
        <DesktopSidebar />
        <main
          className="flex-1 overflow-y-auto w-full relative md:ml-[240px]"
          style={{ scrollbarWidth: "none" }}
        >
          <div style={{ maxWidth: 520, margin: "0 auto", padding: "24px 20px 120px" }}>
            {/* Header */}
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
              <button
                onClick={() => router.back()}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-primary)", display: "flex" }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 24 }}>arrow_back</span>
              </button>
              <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--text-primary)" }}>Tải lên</h1>
            </div>

            {done ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                style={{ textAlign: "center", padding: "60px 20px" }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 56, color: "#4ADE80", fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: "var(--text-primary)", marginTop: 16 }}>
                  Tải lên thành công!
                </h2>
                <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 8 }}>
                  Đang chuyển về trang chủ...
                </p>
              </motion.div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                {/* File upload zone */}
                <div
                  onClick={() => fileRef.current?.click()}
                  style={{
                    border: "2px dashed var(--border-subtle)",
                    borderRadius: 16,
                    padding: "40px 20px",
                    textAlign: "center",
                    cursor: "pointer",
                    transition: "border-color 0.15s, background 0.15s",
                    background: fileName ? "rgba(201,147,90,0.04)" : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "var(--accent-primary)";
                    e.currentTarget.style.background = "var(--bg-surface)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-subtle)";
                    e.currentTarget.style.background = fileName ? "rgba(201,147,90,0.04)" : "transparent";
                  }}
                >
                  <input
                    ref={fileRef}
                    type="file"
                    accept="audio/*"
                    onChange={handleFileChange}
                    style={{ display: "none" }}
                  />
                  <span
                    className="material-symbols-outlined"
                    style={{
                      fontSize: 40,
                      color: fileName ? "#C9935A" : "var(--text-muted)",
                      fontVariationSettings: "'FILL' 0",
                    }}
                  >
                    {fileName ? "audio_file" : "cloud_upload"}
                  </span>
                  <p style={{ fontSize: 14, color: fileName ? "var(--text-primary)" : "var(--text-secondary)", marginTop: 12, fontWeight: fileName ? 600 : 400 }}>
                    {fileName || "Nhấn để chọn file nhạc"}
                  </p>
                  <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 6 }}>
                    MP3, WAV, FLAC — tối đa 50MB
                  </p>
                </div>

                {/* Title */}
                <UploadField label="Tên bài hát *" value={title} onChange={setTitle} placeholder="Nhập tên bài hát" />

                {/* Artist */}
                <UploadField label="Nghệ sĩ *" value={artist} onChange={setArtist} placeholder="Tên nghệ sĩ hoặc ban nhạc" />

                {/* Caption */}
                <UploadField label="Mô tả" value={caption} onChange={setCaption} placeholder="Viết gì đó về bài hát..." multiline />

                {/* Genre */}
                <div>
                  <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 10 }}>
                    Thể loại * (chọn tối đa 3)
                  </label>
                  <TagSelector
                    items={GENRE_OPTIONS}
                    selected={genres}
                    maxSelect={3}
                    onToggle={handleGenreToggle}
                  />
                </div>

                {/* Submit */}
                <button
                  onClick={handleUpload}
                  disabled={!isValid || uploading}
                  style={{
                    width: "100%",
                    height: 50,
                    borderRadius: 14,
                    border: "none",
                    background: isValid ? "#C9935A" : "rgba(201,147,90,0.3)",
                    color: isValid ? "#100C08" : "rgba(250,243,236,0.4)",
                    fontSize: 16,
                    fontWeight: 600,
                    cursor: isValid && !uploading ? "pointer" : "not-allowed",
                    fontFamily: "inherit",
                    transition: "background 0.15s, opacity 0.15s",
                    opacity: uploading ? 0.7 : 1,
                  }}
                >
                  {uploading ? "Đang tải lên..." : "Đăng bài"}
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
      <BottomNavBar />
    </div>
  );
}

function UploadField({
  label,
  value,
  onChange,
  placeholder,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  multiline?: boolean;
}) {
  const style = {
    width: "100%",
    borderRadius: 12,
    border: "1px solid var(--border-subtle)",
    background: "var(--bg-surface)",
    padding: "12px 14px",
    fontSize: 14,
    color: "var(--text-primary)",
    outline: "none",
    fontFamily: "inherit",
    transition: "border-color 0.15s",
  } as const;

  return (
    <div>
      <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>
        {label}
      </label>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={3}
          style={{ ...style, resize: "none" }}
          onFocus={(e) => { e.currentTarget.style.borderColor = "var(--accent-primary)"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
        />
      ) : (
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          style={style}
          onFocus={(e) => { e.currentTarget.style.borderColor = "var(--accent-primary)"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = "var(--border-subtle)"; }}
        />
      )}
    </div>
  );
}
