"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Compass,
  Flame,
  Instagram,
  MessageCircle,
  Sparkles,
  Users,
  ArrowDownRight,
} from "lucide-react";
import { AnimatedCounter } from "./AnimatedCounter";
import { STUDIO_INFO, buildWhatsAppLink } from "@/data/studio";

interface HeroSectionProps {
  totalCrewBounty: number;
  totalFollowers: number;
  crewCount: number;
}

export function HeroSection({
  totalCrewBounty,
  totalFollowers,
  crewCount,
}: HeroSectionProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 14, ry: x * 14 });
  };

  return (
    <section
      id="inicio"
      className="relative min-h-[85svh] flex items-center pt-24 sm:pt-28 pb-12 sm:pb-16 overflow-hidden"
    >
      {/* Vintage Grand Line Map Atmosphere Layer */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src="/brand/banner-world-map.jpg"
          alt=""
          className="w-full h-full object-cover opacity-[0.07] mix-blend-luminosity scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#08080D]/80 via-[#08080D]/65 to-[#08080D]" />
        {/* Floating Purple Haki Aura */}
        <div className="absolute -top-24 left-1/4 w-[520px] h-[520px] rounded-full bg-[#9333EA]/20 blur-[130px]" />
        <div className="absolute bottom-0 right-1/6 w-[420px] h-[420px] rounded-full bg-[#F5B731]/10 blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7 space-y-6"
          >
            {/* Status Pill */}
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-500/12 border border-purple-400/30 text-xs font-semibold text-purple-200">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-400" />
              </span>
              <span>ESTUDIO INSPIRADO EN ONE PIECE</span>
              <span className="text-zinc-500">•</span>
              <a
                href={STUDIO_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-300 hover:underline"
              >
                {STUDIO_INFO.instagramHandle}
              </a>
            </div>

            {/* Bold Youthful Headline */}
            <h1 className="font-[family-name:var(--font-syne)] text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.03] text-white">
              Tinta digna del{" "}
              <span className="bg-gradient-to-r from-[#C084FC] via-[#A855F7] to-[#F5B731] bg-clip-text text-transparent">
                Nuevo Mundo
              </span>
              <span className="block mt-2 font-[family-name:var(--font-cinzel)] text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[0.14em] text-[#E8D5AD]">
                GRAND LINE TATTOO STUDIO
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed">
              Bienvenido a la tripulación. Descubre a nuestros tatuadores y perforadores en{" "}
              <strong className="text-amber-300 font-semibold">carteles WANTED vivos</strong> cuya
              recompensa sube en tiempo real con sus seguidores, tómate una foto para{" "}
              <strong className="text-purple-300 font-semibold">
                probarte tatuajes con Inteligencia Artificial
              </strong>{" "}
              y crea tu propio cartel de Se Busca.
            </p>

            {/* Primary Dynamic CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#probador-ia"
                className="haki-glow inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#9333EA] via-[#7E22CE] to-[#6D28D9] hover:from-[#A855F7] hover:to-[#7E22CE] text-white font-bold text-sm sm:text-base transition-all hover:-translate-y-0.5"
              >
                <Camera className="w-5 h-5" />
                Probar Tatuaje con IA
                <Sparkles className="w-4 h-4 text-amber-300" />
              </a>

              <a
                href="#tripulacion"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#E8D5AD]/10 hover:bg-[#E8D5AD]/20 border border-[#E8D5AD]/35 text-[#F4E6C4] font-bold text-sm sm:text-base transition-all hover:-translate-y-0.5"
              >
                <Flame className="w-4 h-4 text-amber-400" />
                Ver Carteles WANTED
                <ArrowDownRight className="w-4 h-4" />
              </a>
            </div>

            {/* Interactive Live Telemetry Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-4">
              <div className="glass-deck rounded-2xl p-3.5 border-amber-400/20">
                <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                  Recompensa Crew
                </div>
                <div className="mt-1 font-[family-name:var(--font-mono)] text-base sm:text-lg font-extrabold text-amber-300">
                  ฿ <AnimatedCounter value={totalCrewBounty} />-
                </div>
                <div className="text-[11px] text-amber-200/70 mt-0.5">
                  Sincronizada con seguidores
                </div>
              </div>

              <div className="glass-deck rounded-2xl p-3.5 border-purple-400/20">
                <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-purple-400" />
                  Comunidad IG
                </div>
                <div className="mt-1 font-[family-name:var(--font-mono)] text-base sm:text-lg font-extrabold text-white">
                  <AnimatedCounter value={totalFollowers} suffix="+" />
                </div>
                <div className="text-[11px] text-purple-300/80 mt-0.5">
                  {crewCount} tripulantes activos
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1 glass-deck rounded-2xl p-3.5 border-white/10 flex flex-col justify-between">
                <div className="text-[11px] uppercase tracking-wider text-zinc-400 font-semibold">
                  Contacto Directo
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <a
                    href={STUDIO_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 text-pink-200 text-xs font-semibold transition-colors"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                    IG
                  </a>
                  <a
                    href={buildWhatsAppLink("¡Hola Grand Line Tattoo Studio! Quiero información.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    {STUDIO_INFO.whatsappDisplay}
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Interactive 3D Metallic Studio Emblem Portal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.12 }}
            className="lg:col-span-5 flex justify-center"
          >
            <div
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
              className="relative w-full max-w-[460px] [perspective:1100px]"
            >
              {/* Orbiting Decorative Log Pose Ring */}
              <div className="absolute -inset-2 sm:-inset-4 rounded-[34px] border border-purple-500/25 pointer-events-none" />
              <div className="hidden sm:block absolute -inset-7 rounded-full border border-dashed border-amber-400/15 spin-slow pointer-events-none" />

              {/* 3D Interactive Card housing the real Dark Steel Grand Line Logo */}
              <div
                style={{
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  transition: "transform 160ms ease-out",
                }}
                className="relative rounded-[28px] overflow-hidden border border-purple-400/35 bg-[#0E1118] shadow-[0_30px_90px_rgba(147,51,234,0.35)]"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <img
                    src="/brand/logo-steel-hero.jpg"
                    alt="Grand Line Tattoo Studio Emblema Metálico"
                    className="w-full h-full object-cover scale-[1.03]"
                  />
                  {/* Subtle Violet Neon Rim Highlight */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#9333EA]/25 via-transparent to-amber-400/15 pointer-events-none" />
                </div>

                {/* Interactive Bottom Deck inside Emblem Card */}
                <div className="p-4 bg-[#0B0C14]/95 border-t border-white/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center text-purple-300">
                      <Compass className="w-5 h-5 spin-slow" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white tracking-wide">
                        Log Pose Calibrado
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        Anime · Cómic · Blackwork · Piercing
                      </div>
                    </div>
                  </div>
                  <a
                    href="#crea-tu-wanted"
                    className="px-3 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-amber-200 text-xs font-bold transition-colors shrink-0"
                  >
                    + Tu Wanted
                  </a>
                </div>
              </div>

              {/* Floating Purple Sticker Badge */}
              <motion.a
                href="#probador-ia"
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="hidden sm:flex items-center gap-2.5 absolute -bottom-5 -left-6 px-3.5 py-2.5 rounded-2xl glass-deck border-purple-400/40 shadow-2xl hover:border-purple-300 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg overflow-hidden bg-white p-0.5 shrink-0">
                  <img
                    src="/brand/logo-purple-sticker.jpg"
                    alt="GL Neon"
                    className="w-full h-full object-cover scale-125"
                  />
                </div>
                <div className="text-left">
                  <div className="text-xs font-extrabold text-white">IA Try-On Live</div>
                  <div className="text-[10px] text-purple-300">Sube tu foto o usa cámara</div>
                </div>
              </motion.a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
