"use client";

import { motion, AnimatePresence } from "framer-motion";
import { SpotifyIcon } from "@/components/icons";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void; // Mock callback
}

export default function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps) {
  // Simulate login process
  const handleSpotifyLogin = () => {
    // In reality, this would be: signIn('spotify')
    console.log("Mock identifying with Spotify...");
    setTimeout(() => {
      onLoginSuccess();
      onClose();
    }, 1000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <div className="fixed inset-0 z-[101] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="w-full max-w-sm bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-[32px] p-8 md:p-10 shadow-2xl pointer-events-auto relative overflow-hidden"
            >
              {/* Decorative gradient blob */}
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-[var(--accent-primary)] rounded-full blur-[60px] opacity-20" />

              <div className="flex flex-col items-center text-center relative z-10">
                <div className="w-16 h-16 rounded-full bg-[var(--accent-muted)] text-[var(--accent-primary)] flex items-center justify-center mb-6">
                  <span className="font-display font-bold text-3xl leading-none pt-1">M</span>
                </div>
                
                <h2 className="font-display font-bold text-2xl text-[var(--text-primary)] mb-2">
                  Đăng nhập vào Mutik
                </h2>
                <p className="text-[var(--text-secondary)] text-sm mb-8 leading-relaxed">
                  Kết nối với Spotify để trải nghiệm lướt nhạc cá nhân hóa, lưu bài hát và tạo playlist của riêng bạn.
                </p>

                <button
                  onClick={handleSpotifyLogin}
                  className="w-full h-12 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-bold flex items-center justify-center gap-3 transition-colors active:scale-95 duration-200"
                >
                  <SpotifyIcon size={24} className="text-black" />
                  Tiếp tục với Spotify
                </button>

                <button 
                  onClick={onClose}
                  className="mt-6 text-[var(--text-muted)] hover:text-[var(--text-primary)] text-sm font-medium transition-colors"
                >
                  Lúc khác nhé
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
