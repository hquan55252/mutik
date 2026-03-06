"use client";

import { useState } from "react";
import { SearchIcon } from "@/components/icons";
import LoginModal from "@/components/ui/LoginModal";

export default function DesktopHeader() {
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  return (
    <>
      <header className="hidden md:flex fixed top-0 w-full h-[60px] bg-[var(--bg-primary)] border-b border-[var(--border-muted)] z-50 items-center justify-between px-6">
        {/* ── Logo ── */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-[var(--accent-primary)] flex items-center justify-center">
            <span className="font-display font-bold text-[var(--bg-primary)] text-xl leading-none pt-1">M</span>
          </div>
          <span className="font-display font-semibold text-2xl tracking-wide text-[var(--text-primary)]">
            Mutik
          </span>
        </div>

        {/* ── Search Bar ── */}
        <div className="flex-1 max-w-[400px] mx-8 relative">
          <input
            type="text"
            placeholder="Tìm kiếm..."
            className="w-full h-10 bg-[var(--bg-surface)] rounded-full pl-4 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--border-subtle)] text-[var(--text-primary)] placeholder-[var(--text-muted)]"
          />
          <div className="absolute right-0 top-0 w-12 h-10 flex items-center justify-center border-l border-[var(--border-muted)]">
            <SearchIcon size={18} strokeWidth={2} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer transition-colors" />
          </div>
        </div>

        {/* ── Actions ── */}
        <div className="flex items-center gap-4">
          <button className="h-9 px-4 rounded-md font-medium text-sm bg-[var(--bg-surface)] hover:bg-[var(--bg-card)] border border-[var(--border-subtle)] transition-colors">
            Tải lên
          </button>
          <button 
            onClick={() => setIsLoginModalOpen(true)}
            className="h-9 px-5 rounded-md font-semibold text-sm bg-[var(--accent-primary)] text-[var(--bg-primary)] hover:opacity-90 transition-opacity"
          >
            Đăng nhập
          </button>
        </div>
      </header>
      
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
        onLoginSuccess={() => console.log('Login success mock')} 
      />
    </>
  );
}
