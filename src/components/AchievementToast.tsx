"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Award, Sparkles, X } from "lucide-react";

export interface ToastNotice {
  id: string;
  title: string;
  subtitle: string;
  berries?: number;
}

interface AchievementToastProps {
  toast: ToastNotice | null;
  onDismiss: () => void;
}

export function AchievementToast({ toast, onDismiss }: AchievementToastProps) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id}
          initial={{ opacity: 0, y: 30, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.94 }}
          className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-[360px] z-50"
        >
          <div className="rounded-2xl bg-[#131320]/95 backdrop-blur-xl border border-amber-400/45 shadow-[0_20px_60px_rgba(0,0,0,0.75)] p-3.5 flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-purple-600 flex items-center justify-center shrink-0 text-black shadow-lg">
              <Award className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                <Sparkles className="w-3 h-3" />
                Logro Desbloqueado
                {toast.berries ? (
                  <span className="ml-auto font-mono text-emerald-300">
                    +฿{toast.berries.toLocaleString("en-US")}
                  </span>
                ) : null}
              </div>
              <div className="text-sm font-extrabold text-white leading-tight mt-0.5 truncate">
                {toast.title}
              </div>
              <div className="text-xs text-zinc-300 mt-0.5 leading-snug">
                {toast.subtitle}
              </div>
            </div>
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Cerrar notificación"
              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
