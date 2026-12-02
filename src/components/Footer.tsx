"use client";

import { Compass, Instagram, MessageCircle } from "lucide-react";
import { STUDIO_INFO, buildWhatsAppLink } from "@/data/studio";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#050509] pt-12 pb-24 lg:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl overflow-hidden bg-white p-0.5 shadow-[0_0_24px_rgba(168,85,247,0.35)]">
              <img
                src="/brand/logo-circle-bw.jpg"
                alt="Grand Line Tattoo Studio Sello"
                className="w-full h-full object-cover scale-110"
              />
            </div>
            <div>
              <div className="font-[family-name:var(--font-cinzel)] font-black text-base tracking-wider text-white flex items-center gap-1.5">
                GRAND LINE TATTOO STUDIO
                <Compass className="w-4 h-4 text-purple-400" />
              </div>
              <p className="text-xs text-zinc-400">
                Inspirado en el universo de One Piece · Arte, tinta y perforaciones de otro nivel.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={STUDIO_INFO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/6 hover:bg-pink-500/20 border border-white/10 text-xs font-bold text-zinc-200 transition-colors"
            >
              <Instagram className="w-4 h-4 text-pink-400" />
              {STUDIO_INFO.instagramHandle}
            </a>
            <a
              href={buildWhatsAppLink("¡Hola Grand Line Tattoo Studio!")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/6 hover:bg-emerald-500/20 border border-white/10 text-xs font-bold text-zinc-200 transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              WhatsApp {STUDIO_INFO.whatsappDisplay}
            </a>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-zinc-500">
          <span>© {new Date().getFullYear()} Grand Line Tattoo Studio. Todos los derechos reservados.</span>
          <span>Hecho con Haki del Conquistador · Next.js + Tailwind + AI Ink Engine</span>
        </div>
      </div>
    </footer>
  );
}
