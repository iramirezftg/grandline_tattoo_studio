"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  Camera,
  Calculator,
  Clock,
  Flame,
  Shield,
  Sparkles,
} from "lucide-react";

interface BodyZoneInfo {
  id: string;
  label: string;
  quoteZoneLabel: string;
  hakiLevel: string;
  painScore: number; // 1 - 10
  healingTime: string;
  recommendedArtist: string;
  bestStyles: string[];
  tip: string;
  demoCanvasId: "forearm" | "shoulder";
  // Hotspot coordinates inside the 220x360 stylized silhouette SVG
  cx: number;
  cy: number;
}

const BODY_ZONES: BodyZoneInfo[] = [
  {
    id: "ear-facial",
    label: "Oreja / Facial (Piercing)",
    quoteZoneLabel: "Oreja / Septum / Facial",
    hakiLevel: "Brisa East Blue · Rápido",
    painScore: 3,
    healingTime: "4 – 8 semanas",
    recommendedArtist: "Karla Alarcón",
    bestStyles: ["Ear Curating", "Helix & Conch", "Septum", "Joyería Titanio"],
    tip: "Ideal para un cambio inmediato de look. Karla usa titanio grado implante para cicatrización limpia.",
    demoCanvasId: "shoulder",
    cx: 127,
    cy: 42,
  },
  {
    id: "shoulder",
    label: "Hombro / Brazo Superior",
    quoteZoneLabel: "Hombro / Brazo",
    hakiLevel: "Nivel Grand Line · Cómodo",
    painScore: 3.5,
    healingTime: "2 – 3 semanas",
    recommendedArtist: "Mateo Cruz / Gabriel Zamora",
    bestStyles: ["Blackwork", "Media Manga", "One Piece Custom", "Neo-Japonés"],
    tip: "Excelente tolerancia al dolor y mucha curvatura muscular para piezas con movimiento y olas.",
    demoCanvasId: "shoulder",
    cx: 158,
    cy: 102,
  },
  {
    id: "forearm",
    label: "Antebrazo",
    quoteZoneLabel: "Antebrazo",
    hakiLevel: "Favorito #1 · Bajo Dolor",
    painScore: 2.5,
    healingTime: "2 semanas",
    recommendedArtist: "Gabriel Zamora",
    bestStyles: ["Paneles Manga", "Brújulas", "Fineline", "Anime Blackwork"],
    tip: "La mejor zona para tu primer tatuaje o paneles de manga: plana, fácil de cuidar y luce increíble diario.",
    demoCanvasId: "forearm",
    cx: 174,
    cy: 162,
  },
  {
    id: "wrist",
    label: "Muñeca / Mano",
    quoteZoneLabel: "Muñeca / Tobillo",
    hakiLevel: "Precisión · Sensible",
    painScore: 5.5,
    healingTime: "2 – 3 semanas",
    recommendedArtist: "Renata Vega",
    bestStyles: ["Fineline Minimal", "Símbolos X de Alabasta", "Micro-Ornamental"],
    tip: "Piel más delgada pero sesiones rápidas. Perfecta para símbolos pequeños con mucho significado.",
    demoCanvasId: "forearm",
    cx: 184,
    cy: 205,
  },
  {
    id: "chest-ribs",
    label: "Pecho / Costillas",
    quoteZoneLabel: "Espalda / Pecho",
    hakiLevel: "Haki del Rey · Intenso",
    painScore: 8,
    healingTime: "3 semanas",
    recommendedArtist: "Gabriel Zamora / Mateo Cruz",
    bestStyles: ["Piezas Épicas", "Frase + Símbolo", "Polilla Esternón"],
    tip: "Zona intensa pero con resultados espectaculares. Ven bien descansado e hidratado antes de tu sesión.",
    demoCanvasId: "shoulder",
    cx: 110,
    cy: 136,
  },
  {
    id: "leg",
    label: "Pierna / Gemelo",
    quoteZoneLabel: "Pierna / Gemelo",
    hakiLevel: "Equilibrado · Gran Lienzo",
    painScore: 4,
    healingTime: "2 – 3 semanas",
    recommendedArtist: "Mateo Cruz",
    bestStyles: ["Katanas", "Barcos Piratas", "Dotwork", "Anime Color"],
    tip: "Mucho espacio vertical ideal para katanas, personajes de cuerpo completo y piezas detalladas.",
    demoCanvasId: "forearm",
    cx: 92,
    cy: 288,
  },
];

interface BodyHakiMapProps {
  onSelectZoneForQuote: (zoneLabel: string, isPiercing: boolean) => void;
  onJumpToTryOn: (demoCanvasId: "forearm" | "shoulder") => void;
}

export function BodyHakiMap({
  onSelectZoneForQuote,
  onJumpToTryOn,
}: BodyHakiMapProps) {
  const [selectedId, setSelectedId] = useState<string>("forearm");
  const activeZone =
    BODY_ZONES.find((z) => z.id === selectedId) || BODY_ZONES[2];

  const painColor =
    activeZone.painScore <= 3.5
      ? "from-emerald-400 to-cyan-400"
      : activeZone.painScore <= 6
      ? "from-amber-400 to-orange-400"
      : "from-pink-500 to-red-500";

  return (
    <section
      id="mapa-haki"
      className="relative py-16 sm:py-24 border-t border-white/8 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-purple-200 text-xs font-bold tracking-widest uppercase">
            <Activity className="w-3.5 h-3.5 text-amber-300" />
            Mapa Interactivo de Haki & Sensibilidad
          </div>
          <h2 className="font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold text-white">
            ¿Dónde duele menos y{" "}
            <span className="bg-gradient-to-r from-[#C084FC] to-[#F5B731] bg-clip-text text-transparent">
              luce mejor?
            </span>
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base">
            Toca cualquier punto brillante en el mapa corporal para consultar la escala de dolor,
            curación y artista recomendado antes de agendar.
          </p>
        </div>

        <div className="rounded-[32px] glass-deck border-purple-500/25 p-5 sm:p-8 grid lg:grid-cols-12 gap-8 items-center">
          {/* Interactive Stylized Body Map SVG */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[260px] aspect-[220/360] flex items-center justify-center">
              <svg
                viewBox="0 0 220 360"
                className="w-full h-full drop-shadow-[0_0_30px_rgba(147,51,234,0.28)]"
                aria-label="Mapa interactivo de zonas corporales"
              >
                {/* Stylized minimal cyber-pirate silhouette */}
                <g
                  fill="rgba(168, 85, 247, 0.08)"
                  stroke="rgba(192, 132, 252, 0.45)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {/* Head */}
                  <circle cx="110" cy="42" r="22" />
                  {/* Neck */}
                  <path d="M101 63 L101 76 M119 63 L119 76" />
                  {/* Torso + Shoulders */}
                  <path d="M70 84 Q110 72 150 84 L144 196 Q110 206 76 196 Z" />
                  {/* Left Arm */}
                  <path d="M70 86 L48 148 L36 210 L48 214 L64 156 L78 112" />
                  {/* Right Arm */}
                  <path d="M150 86 L172 148 L186 210 L174 214 L156 156 L142 112" />
                  {/* Left Leg */}
                  <path d="M78 197 L76 286 L72 346 L94 346 L102 276 L106 202" />
                  {/* Right Leg */}
                  <path d="M142 197 L144 286 L148 346 L126 346 L118 276 L114 202" />
                </g>

                {/* Interactive Haki Hotspots */}
                {BODY_ZONES.map((zone) => {
                  const isActive = zone.id === activeZone.id;
                  return (
                    <g
                      key={zone.id}
                      onClick={() => setSelectedId(zone.id)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                    >
                      {isActive && (
                        <circle
                          cx={zone.cx}
                          cy={zone.cy}
                          r="18"
                          fill="rgba(245, 183, 49, 0.22)"
                          stroke="#F5B731"
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                        />
                      )}
                      <circle
                        cx={zone.cx}
                        cy={zone.cy}
                        r={isActive ? 9 : 6.5}
                        fill={isActive ? "#F5B731" : "#A855F7"}
                        stroke="#08080D"
                        strokeWidth="2.5"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Mobile-Friendly Quick Zone Selector Pills */}
            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {BODY_ZONES.map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedId(zone.id)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                    zone.id === activeZone.id
                      ? "bg-amber-400 text-black border-amber-300 shadow"
                      : "bg-white/5 text-zinc-300 border-white/10 hover:bg-white/12"
                  }`}
                >
                  {zone.label.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Right Dynamic Zone Intel Panel */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeZone.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold uppercase tracking-[0.18em] text-amber-300 flex items-center gap-1.5">
                      <Flame className="w-4 h-4" />
                      {activeZone.hakiLevel}
                    </div>
                    <h3 className="mt-1 font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-extrabold text-white">
                      {activeZone.label}
                    </h3>
                  </div>

                  <div className="px-3.5 py-2 rounded-2xl bg-black/45 border border-white/10 text-right">
                    <div className="text-[10px] uppercase tracking-wider text-zinc-400">
                      Escala de Dolor
                    </div>
                    <div className="font-mono text-lg font-extrabold text-white">
                      {activeZone.painScore} / 10
                    </div>
                  </div>
                </div>

                {/* Animated Haki Intensity Meter */}
                <div className="space-y-1.5">
                  <div className="h-3 rounded-full bg-white/10 overflow-hidden p-0.5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${activeZone.painScore * 10}%` }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                      className={`h-full rounded-full bg-gradient-to-r ${painColor}`}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-zinc-400">
                    <span>1 · Súper llevadero</span>
                    <span>5 · Moderado</span>
                    <span>10 · Reto Nuevo Mundo</span>
                  </div>
                </div>

                {/* Key Metadata Cards */}
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                    <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-purple-400" />
                      Curación Estimada
                    </div>
                    <div className="mt-1 text-sm font-bold text-white">
                      {activeZone.healingTime}
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5">
                    <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      Artista Recomendado
                    </div>
                    <div className="mt-1 text-sm font-bold text-amber-200">
                      {activeZone.recommendedArtist}
                    </div>
                  </div>
                </div>

                {/* Tip & Styles */}
                <div className="rounded-2xl bg-purple-500/10 border border-purple-400/25 p-4 space-y-2.5">
                  <div className="flex items-start gap-2 text-xs sm:text-sm text-zinc-200 leading-relaxed">
                    <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{activeZone.tip}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeZone.bestStyles.map((style) => (
                      <span
                        key={style}
                        className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/10 text-[11px] font-semibold text-purple-200"
                      >
                        {style}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Action CTAs */}
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onJumpToTryOn(activeZone.demoCanvasId)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#9333EA] to-[#7C3AED] hover:from-[#A855F7] hover:to-[#9333EA] text-white text-xs sm:text-sm font-extrabold transition-all cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    Probar esta zona con IA
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onSelectZoneForQuote(
                        activeZone.quoteZoneLabel,
                        activeZone.id === "ear-facial"
                      )
                    }
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-200 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                  >
                    <Calculator className="w-4 h-4" />
                    Cotizar en {activeZone.label.split(" ")[0]}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
