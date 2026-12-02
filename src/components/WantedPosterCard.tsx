"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Instagram, Plus, Sparkles, Eye } from "lucide-react";
import {
  CrewArtist,
  calculateBounty,
  getBountyRank,
} from "@/data/studio";
import { AnimatedCounter } from "./AnimatedCounter";

interface WantedPosterCardProps {
  artist: CrewArtist;
  onSelect: (artist: CrewArtist) => void;
  onBoostFollower: (artistId: string, delta: number) => void;
}

export function WantedPosterCard({
  artist,
  onSelect,
  onBoostFollower,
}: WantedPosterCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [justBoosted, setJustBoosted] = useState(false);

  const bounty = calculateBounty(
    artist.followers,
    artist.bountyPerFollower,
    artist.reviewsBonusBounty || 0
  );
  const rank = getBountyRank(bounty);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 10, ry: x * 10 });
  };

  const handleQuickFollowBoost = (e: React.MouseEvent) => {
    e.stopPropagation();
    onBoostFollower(artist.id, 1);
    setJustBoosted(true);
    setTimeout(() => setJustBoosted(false), 1200);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      className="relative group [perspective:1200px]"
    >
      {/* Celebratory Bounty Up Burst */}
      <AnimatePresence>
        {justBoosted && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.85 }}
            animate={{ opacity: 1, y: -16, scale: 1 }}
            exit={{ opacity: 0, y: -32, scale: 0.9 }}
            className="absolute -top-4 inset-x-0 z-30 flex justify-center pointer-events-none"
          >
            <span className="px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-[#1D1208] font-extrabold text-xs tracking-wider shadow-[0_0_24px_rgba(245,183,49,0.8)] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              ¡RECOMPENSA +฿{artist.bountyPerFollower.toLocaleString("en-US")}!
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Authentic Interactive Wanted Poster */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(artist)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(artist);
          }
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: "transform 180ms ease-out",
        }}
        className="wanted-parchment cursor-pointer rounded-xl p-4 sm:p-5 border-2 border-[#7A5429]/65 group-hover:border-[#A855F7] group-hover:shadow-[0_25px_70px_rgba(147,51,234,0.32)] transition-shadow select-none overflow-hidden"
      >
        {/* Top Rank Ribbon Tag */}
        <div className="relative z-10 flex items-center justify-between mb-1">
          <span className="text-[9px] font-extrabold uppercase tracking-[0.22em] px-2 py-0.5 rounded bg-[#2B1A10]/10 text-[#3B2314] border border-[#2B1A10]/20">
            {rank.tier}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#3B2314] bg-[#2B1A10]/10 px-2 py-0.5 rounded">
            <Instagram className="w-3 h-3 text-[#7E22CE]" />
            <AnimatedCounter value={artist.followers} />
          </span>
        </div>

        {/* Classic WANTED Headline */}
        <div className="relative z-10 text-center">
          <h3 className="wanted-ink font-[family-name:var(--font-cinzel)] font-black text-[clamp(1.85rem,5.4vw,2.45rem)] leading-none tracking-[0.12em] scale-y-110 whitespace-nowrap">
            WANTED
          </h3>
        </div>

        {/* Framed Sepia Halftone Portrait */}
        <div className="relative z-10 mt-2.5 aspect-[4/3.1] w-full overflow-hidden border-[3px] border-[#2B1A10] bg-[#1E140D] shadow-inner">
          <img
            src={artist.portrait}
            alt={artist.name}
            style={
              artist.portraitScale
                ? { transform: `scale(${artist.portraitScale})` }
                : undefined
            }
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />

          {/* Subtle Halftone & Hover Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C110A]/75 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#F5E6C8] bg-[#1A100A]/80 backdrop-blur-sm px-2.5 py-1 rounded-lg border border-amber-300/30">
              <Eye className="w-3.5 h-3.5 text-amber-300" />
              Abrir Expediente
            </span>
            {artist.isVerifiedOriginalCrew && (
              <span className="text-[10px] font-extrabold uppercase tracking-wider bg-purple-600/90 text-white px-2 py-0.5 rounded-md">
                Crew Original
              </span>
            )}
          </div>
        </div>

        {/* DEAD OR ALIVE */}
        <div className="relative z-10 mt-2.5 flex items-center justify-center gap-1.5">
          <span className="text-[#4B2E1B] text-base font-serif leading-none">❧</span>
          <span className="wanted-ink font-[family-name:var(--font-cinzel)] font-extrabold text-xs sm:text-sm tracking-[0.22em] whitespace-nowrap">
            {artist.statusTag}
          </span>
          <span className="text-[#4B2E1B] text-base font-serif leading-none scale-x-[-1]">❧</span>
        </div>

        {/* Artist Pirate Name */}
        <div className="relative z-10 text-center mt-0.5">
          <div className="wanted-ink font-[family-name:var(--font-cinzel)] font-black text-lg sm:text-xl tracking-[0.05em] truncate">
            {artist.name}
          </div>
          <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#5C3A21] truncate">
            {artist.epithet}
          </div>
        </div>

        {/* LIVE DYNAMIC BOUNTY LINE */}
        <div className="relative z-10 mt-2 flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-[#2B1A10]/[0.07] border border-[#2B1A10]/15 overflow-hidden">
          <span
            className="wanted-ink font-[family-name:var(--font-cinzel)] font-black text-xl sm:text-2xl leading-none shrink-0"
            title="Berries (1 seguidor = ฿10,000)"
          >
            ฿
          </span>
          <AnimatedCounter
            value={bounty}
            suffix="-"
            className="wanted-ink font-[family-name:var(--font-mono)] font-extrabold text-base sm:text-lg tracking-normal tabular-nums whitespace-nowrap"
          />
        </div>

        {/* Wanted Flavor Crime Text + MARINE stamp */}
        <div className="relative z-10 mt-2.5 flex items-end justify-between gap-2 pt-2 border-t border-[#2B1A10]/20">
          <p className="text-[9.5px] leading-[1.3] font-bold uppercase text-[#3A2315] line-clamp-3 flex-1">
            {artist.wantedCrime}
          </p>
          <div className="font-[family-name:var(--font-cinzel)] font-black text-xs sm:text-sm tracking-[0.12em] text-[#2B1A10] shrink-0">
            MARINE
          </div>
        </div>

        {/* Interactive Footer inside Poster: Boost Follower = Increase Bounty Live! */}
        <div className="relative z-10 mt-3 pt-2.5 border-t border-dashed border-[#2B1A10]/25 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleQuickFollowBoost}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#2B1A10] hover:bg-[#7E22CE] text-[#F5E7C9] text-[11px] font-bold transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="w-3 h-3 text-amber-300" />
            Seguir (+฿{(artist.bountyPerFollower / 1000).toFixed(0)}k)
          </button>

          <span className="text-[11px] font-extrabold text-[#4A2B18] underline decoration-dotted underline-offset-2 group-hover:text-[#7E22CE] transition-colors">
            Ver redes y arte →
          </span>
        </div>
      </div>
    </motion.div>
  );
}
