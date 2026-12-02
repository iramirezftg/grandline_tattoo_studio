"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Instagram,
  MessageCircle,
  Sparkles,
  Calendar,
  Award,
  TrendingUp,
  Image as ImageIcon,
  Camera,
  ExternalLink,
} from "lucide-react";
import {
  CrewArtist,
  STUDIO_INFO,
  buildWhatsAppLink,
  calculateBounty,
  getBountyRank,
} from "@/data/studio";
import { AnimatedCounter } from "./AnimatedCounter";

interface ArtistModalProps {
  artist: CrewArtist | null;
  onClose: () => void;
  onBoostFollower: (artistId: string, delta: number) => void;
  onTryStyleInLab: (artistId: string) => void;
}

export function ArtistModal({
  artist,
  onClose,
  onBoostFollower,
  onTryStyleInLab,
}: ArtistModalProps) {
  const [showOriginalPoster, setShowOriginalPoster] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  useEffect(() => {
    setShowOriginalPoster(false);
    setLightboxImage(null);
  }, [artist?.id]);

  // Lock background scroll & support Escape key while modal is open
  useEffect(() => {
    if (!artist) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (lightboxImage) {
          setLightboxImage(null);
        } else {
          onClose();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [artist, lightboxImage, onClose]);

  if (!artist) return null;

  const bounty = calculateBounty(
    artist.followers,
    artist.bountyPerFollower,
    artist.reviewsBonusBounty || 0
  );
  const rank = getBountyRank(bounty);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: "spring", damping: 24, stiffness: 280 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#10111A] border border-purple-500/30 shadow-[0_30px_100px_rgba(0,0,0,0.85)]"
        >
          {/* Top Dossier Header */}
          <div className="sticky top-0 z-20 flex items-center justify-between gap-3 px-4 sm:px-7 py-3.5 sm:py-4 bg-[#10111A]/95 backdrop-blur-md border-b border-white/10">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
              <span
                className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-[0.16em] border shrink-0"
                style={{
                  color: rank.color,
                  borderColor: `${rank.color}55`,
                  backgroundColor: `${rank.color}18`,
                }}
              >
                {rank.title}
              </span>
              <h3 className="font-[family-name:var(--font-cinzel)] font-black text-base sm:text-xl text-white truncate">
                {artist.name}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar expediente"
              className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-zinc-200 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 sm:p-7 grid lg:grid-cols-12 gap-7">
            {/* Left Column: Poster Showcase + Live Follower-Bounty Calculator */}
            <div className="lg:col-span-5 space-y-4">
              {artist.originalPoster && (
                <div className="flex rounded-xl bg-white/5 p-1 border border-white/10">
                  <button
                    type="button"
                    onClick={() => setShowOriginalPoster(false)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      !showOriginalPoster
                        ? "bg-purple-600 text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Cartel Dinámico Live
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowOriginalPoster(true)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      showOriginalPoster
                        ? "bg-amber-500 text-black"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    Poster Original Estudio
                  </button>
                </div>
              )}

              {showOriginalPoster && artist.originalPoster ? (
                <div className="rounded-2xl overflow-hidden border-2 border-amber-400/40 shadow-2xl">
                  <img
                    src={artist.originalPoster}
                    alt={`Cartel Wanted original de ${artist.name}`}
                    className="w-full h-auto object-cover"
                  />
                </div>
              ) : (
                <div className="wanted-parchment rounded-2xl p-5 border-2 border-[#7A5429]/70">
                  <div className="relative z-10 text-center">
                    <div className="wanted-ink font-[family-name:var(--font-cinzel)] font-black text-4xl tracking-[0.14em]">
                      WANTED
                    </div>
                  </div>
                  <div className="relative z-10 mt-2.5 aspect-[4/3.1] overflow-hidden border-[3px] border-[#2B1A10]">
                    <img
                      src={artist.portrait}
                      alt={artist.name}
                      style={
                        artist.portraitScale
                          ? { transform: `scale(${artist.portraitScale})` }
                          : undefined
                      }
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="relative z-10 mt-2 text-center wanted-ink font-[family-name:var(--font-cinzel)] font-extrabold text-sm tracking-[0.26em]">
                    {artist.statusTag}
                  </div>
                  <div className="relative z-10 text-center wanted-ink font-[family-name:var(--font-cinzel)] font-black text-2xl">
                    {artist.name}
                  </div>
                  <div className="relative z-10 mt-1.5 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#2B1A10]/10">
                    <span className="wanted-ink font-[family-name:var(--font-cinzel)] font-black text-2xl">
                      ฿
                    </span>
                    <AnimatedCounter
                      value={bounty}
                      suffix="-"
                      className="wanted-ink font-[family-name:var(--font-mono)] font-extrabold text-xl"
                    />
                  </div>
                  <p className="relative z-10 mt-2.5 text-[10px] font-bold uppercase text-[#3A2315] leading-snug">
                    {artist.wantedCrime}
                  </p>
                </div>
              )}

              {/* Live Formula Box: Instagram Followers -> Bounty */}
              <div className="rounded-2xl bg-white/[0.04] border border-amber-400/25 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4" />
                    Motor de Recompensa IG
                  </span>
                  <span className="text-[11px] font-mono text-zinc-400">
                    × ฿{artist.bountyPerFollower.toLocaleString("en-US")} / seg
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-400">Seguidores Instagram:</span>
                  <span className="font-mono font-bold text-white">
                    <AnimatedCounter value={artist.followers} />
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onBoostFollower(artist.id, 1)}
                    className="py-2 rounded-xl bg-purple-600/25 hover:bg-purple-600/45 border border-purple-400/35 text-purple-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    +1 Seguidor
                  </button>
                  <button
                    type="button"
                    onClick={() => onBoostFollower(artist.id, 25)}
                    className="py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/35 text-amber-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    +25 Viral
                  </button>
                  <button
                    type="button"
                    onClick={() => onBoostFollower(artist.id, 150)}
                    className="py-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/35 border border-pink-400/35 text-pink-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    +150 Reel
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Artist Info, Socials, Haki Stats, Portfolio & Booking */}
            <div className="lg:col-span-7 space-y-6">
              {/* Role & Bio */}
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-purple-300 font-bold">
                  {artist.epithet}
                </div>
                <h4 className="mt-1 font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-extrabold text-white">
                  {artist.role}
                </h4>
                <p className="mt-3 text-sm sm:text-base text-zinc-300 leading-relaxed">
                  {artist.bio}
                </p>

                {/* Specialties Tags */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {artist.specialties.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-200 text-xs font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Quick Credentials Row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                  <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-amber-400" />
                    Experiencia
                  </div>
                  <div className="mt-1 font-mono font-extrabold text-lg text-white">
                    {artist.experienceYears}+ años
                  </div>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                  <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    Piezas / Citas
                  </div>
                  <div className="mt-1 font-mono font-extrabold text-lg text-white">
                    {artist.tattoosCompleted}+
                  </div>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                  <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    Agenda
                  </div>
                  <div className="mt-1 text-xs font-bold text-emerald-300 leading-snug">
                    {artist.availability}
                  </div>
                </div>
              </div>

              {/* Haki Skill Bars */}
              <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-4 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-zinc-300">
                  Dominio de Haki & Técnica
                </div>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  {artist.stats.map((stat) => (
                    <div key={stat.label} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-zinc-300">{stat.label}</span>
                        <span className="font-mono text-amber-300">{stat.value}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${stat.value}%` }}
                          transition={{ duration: 0.7, ease: "easeOut" }}
                          className="h-full rounded-full bg-gradient-to-r from-[#9333EA] to-[#F5B731]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Portfolio Showcase */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-zinc-300 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-purple-400" />
                    Portafolio & Flash Destacado
                  </div>
                  <span className="text-[11px] text-zinc-400">Toca para ampliar</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {artist.portfolio.map((piece) => (
                    <button
                      key={piece.id}
                      type="button"
                      onClick={() => setLightboxImage(piece.image)}
                      className="group relative aspect-square rounded-2xl overflow-hidden border border-white/15 bg-zinc-900 text-left cursor-pointer"
                    >
                      <img
                        src={piece.image}
                        alt={piece.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent p-2.5 flex flex-col justify-end">
                        <div className="text-xs font-bold text-white leading-tight">
                          {piece.title}
                        </div>
                        <div className="text-[10px] text-amber-300">
                          {piece.style} · {piece.hours}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Social Links & Primary Actions */}
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={buildWhatsAppLink(artist.socials.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-[#062016] font-extrabold text-sm transition-all shadow-lg"
                >
                  <MessageCircle className="w-4 h-4" />
                  Agendar con {artist.name.split(" ")[0]} ({STUDIO_INFO.whatsappDisplay})
                </a>

                <button
                  type="button"
                  onClick={() => {
                    onTryStyleInLab(artist.id);
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-[#9333EA] to-[#7C3AED] hover:from-[#A855F7] hover:to-[#9333EA] text-white font-bold text-sm transition-all cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  Probar Flash en IA
                </button>

                <a
                  href={artist.socials.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-white/8 hover:bg-pink-500/20 border border-white/15 hover:border-pink-400/40 text-white text-sm font-semibold transition-colors"
                >
                  <Instagram className="w-4 h-4 text-pink-400" />
                  {artist.socials.instagram}
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              </div>
            </div>
          </div>

          {/* Simple Portfolio Lightbox */}
          {lightboxImage && (
            <div
              onClick={() => setLightboxImage(null)}
              className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            >
              <img
                src={lightboxImage}
                alt="Vista ampliada"
                className="max-h-[85vh] max-w-[90vw] rounded-2xl border border-white/20 object-contain bg-white"
              />
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
