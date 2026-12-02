"use client";

import { useEffect, useState } from "react";
import {
  Compass,
  Crown,
  Menu,
  Sparkles,
  X,
  MessageCircle,
} from "lucide-react";
import { AnimatedCounter } from "./AnimatedCounter";
import { STUDIO_INFO, buildWhatsAppLink } from "@/data/studio";

interface NavbarProps {
  totalCrewBounty: number;
  studioStamps: number;
  spinsAvailable: number;
}

const NAV_LINKS = [
  { href: "#tripulacion", label: "Wanted" },
  { href: "#probador-ia", label: "Probador IA" },
  { href: "#club-fidelidad", label: "Club VIP" },
  { href: "#mapa-haki", label: "Mapa Haki" },
  { href: "#crea-tu-wanted", label: "Tu Wanted" },
  { href: "#cotizador", label: "Cotizar" },
];

export function Navbar({
  totalCrewBounty,
  studioStamps,
  spinsAvailable,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [compassAngle, setCompassAngle] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      setCompassAngle((y * 0.16) % 360);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "py-2" : "py-3.5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div
          className={`flex items-center justify-between gap-2.5 rounded-2xl px-3.5 sm:px-5 py-2.5 transition-all duration-300 ${
            scrolled
              ? "glass-deck shadow-[0_12px_40px_rgba(0,0,0,0.65)] border-purple-500/25"
              : "bg-[#0B0B14]/70 backdrop-blur-md border border-white/10"
          }`}
        >
          {/* Brand Logo + Rotating Log Pose */}
          <a href="#inicio" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
            <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden bg-white p-0.5 shadow-[0_0_18px_rgba(168,85,247,0.45)] group-hover:scale-105 transition-transform">
              <img
                src="/brand/logo-purple-sticker.jpg"
                alt="Grand Line Tattoo Studio Logo"
                className="w-full h-full object-cover scale-125"
              />
            </div>
            <div className="leading-tight">
              <div className="font-[family-name:var(--font-cinzel)] font-extrabold tracking-wider text-xs sm:text-base text-white flex items-center gap-1.5">
                GRAND LINE
                <Compass
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#A855F7] transition-transform duration-200"
                  style={{ transform: `rotate(${compassAngle}deg)` }}
                />
              </div>
              <div className="text-[9px] sm:text-[10px] tracking-[0.24em] uppercase text-zinc-400">
                Tattoo Studio
              </div>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="px-3 py-2 rounded-xl text-xs xl:text-sm font-semibold text-zinc-300 hover:text-white hover:bg-white/8 transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Loyalty Pill, Live Crew Bounty & CTA */}
          <div className="flex items-center gap-2">
            <a
              href="#club-fidelidad"
              title="Tu Pasaporte Pirata y Ruleta de Premios"
              className="relative inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 border border-purple-400/35 text-purple-100 text-xs font-bold transition-colors shrink-0"
            >
              <Crown className="w-3.5 h-3.5 text-amber-300" />
              <span className="font-mono text-[11px]">{studioStamps}/6</span>
              {spinsAvailable > 0 && (
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-80" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
                </span>
              )}
            </a>

            <a
              href="#tripulacion"
              title="Recompensa total combinada de la tripulación"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-400/25 text-amber-300 hover:bg-amber-500/18 transition-colors shrink-0"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="font-[family-name:var(--font-mono)] text-xs font-bold tracking-tight tabular-nums">
                ฿ <AnimatedCounter value={totalCrewBounty} />-
              </span>
            </a>

            <a
              href="#probador-ia"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#7C3AED] hover:from-[#A855F7] hover:to-[#9333EA] text-white text-xs font-bold tracking-wide shadow-[0_0_20px_rgba(147,51,234,0.45)] transition-all hover:-translate-y-0.5 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Probar IA
            </a>

            <a
              href={buildWhatsAppLink(
                "¡Hola Grand Line Tattoo Studio! Quiero agendar una cita o cotizar un tatuaje."
              )}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/8 hover:bg-emerald-500/20 border border-white/10 hover:border-emerald-400/40 text-zinc-100 text-xs font-semibold transition-colors shrink-0"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>{STUDIO_INFO.whatsappDisplay}</span>
            </a>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Abrir menú"
              className="lg:hidden p-2 rounded-xl bg-white/8 text-zinc-200 hover:bg-white/15 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="lg:hidden mt-2 rounded-2xl glass-deck border border-purple-500/25 p-4 flex flex-col gap-1.5 shadow-2xl">
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-400/20 text-amber-300 text-xs mb-1">
              <span className="uppercase tracking-wider font-semibold">Recompensa Crew</span>
              <span className="font-[family-name:var(--font-mono)] font-bold tabular-nums">
                ฿ <AnimatedCounter value={totalCrewBounty} />-
              </span>
            </div>
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-white/10 transition-colors"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#log-pose"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl text-sm font-semibold text-zinc-200 hover:bg-white/10 transition-colors"
            >
              Quiz Log Pose
            </a>
            <a
              href={buildWhatsAppLink(
                "¡Hola Grand Line Tattoo Studio! Quiero cotizar un tatuaje."
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#7C3AED] text-white text-sm font-bold"
            >
              <MessageCircle className="w-4 h-4" />
              Agendar por WhatsApp ({STUDIO_INFO.whatsappDisplay})
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
