"use client";

import { useState } from "react";
import {
  RefreshCw,
  Sliders,
  Radio,
  Plus,
  RotateCcw,
  Sparkles,
  Instagram,
  CheckCircle2,
} from "lucide-react";
import { CrewArtist, calculateBounty } from "@/data/studio";
import { WantedPosterCard } from "./WantedPosterCard";

interface CrewSectionProps {
  crew: CrewArtist[];
  livePulseEnabled: boolean;
  isSyncing: boolean;
  lastSyncNote: string;
  onToggleLivePulse: () => void;
  onSyncInstagram: () => void;
  onSelectArtist: (artist: CrewArtist) => void;
  onBoostFollower: (artistId: string, delta: number) => void;
  onUpdateArtistFollowers: (artistId: string, followers: number) => void;
  onUpdateMultiplier: (multiplier: number) => void;
  onAddCrewMember: (member: CrewArtist) => void;
  onResetCrew: () => void;
}

const FILTER_TABS = [
  { id: "all", label: "Toda la Tripulación" },
  { id: "anime", label: "Anime & Cómic" },
  { id: "piercing", label: "Piercing & Estilo" },
  { id: "blackwork", label: "Blackwork" },
  { id: "fineline", label: "Fineline" },
];

export function CrewSection({
  crew,
  livePulseEnabled,
  isSyncing,
  lastSyncNote,
  onToggleLivePulse,
  onSyncInstagram,
  onSelectArtist,
  onBoostFollower,
  onUpdateArtistFollowers,
  onUpdateMultiplier,
  onAddCrewMember,
  onResetCrew,
}: CrewSectionProps) {
  const [activeFilter, setActiveFilter] = useState("all");
  const [captainDrawerOpen, setCaptainDrawerOpen] = useState(false);

  // Add new crew member form state
  const [newName, setNewName] = useState("");
  const [newRole, setNewRole] = useState("Tatuador Invitado · Anime & Color");
  const [newFollowers, setNewFollowers] = useState("1500");
  const [newCrime, setNewCrime] = useState(
    "BUSCADO POR CREAR TATUAJES LEGENDARIOS EN EL NUEVO MUNDO."
  );

  const filteredCrew = crew.filter((artist) => {
    if (activeFilter === "all") return true;
    const blob = (artist.role + " " + artist.specialties.join(" ") + " " + artist.bio).toLowerCase();
    if (activeFilter === "anime") return blob.includes("anime") || blob.includes("cómic") || blob.includes("manga");
    if (activeFilter === "piercing") return blob.includes("perfor") || blob.includes("piercing") || blob.includes("ear");
    if (activeFilter === "blackwork") return blob.includes("blackwork") || blob.includes("dotwork");
    if (activeFilter === "fineline") return blob.includes("fineline") || blob.includes("ornamental");
    return true;
  });

  const currentMultiplier = crew[0]?.bountyPerFollower || 10000;

  const handleCreateCrew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const followersNum = Math.max(100, parseInt(newFollowers, 10) || 1200);
    const id = newName.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now();
    onAddCrewMember({
      id,
      name: newName.trim().toUpperCase(),
      epithet: "Nuevo Tripulante · Grand Line",
      role: newRole.trim() || "Tatuador Residente",
      statusTag: "DEAD OR ALIVE",
      marineRank: "SUPERNOVA",
      wantedCrime: newCrime.trim().toUpperCase(),
      bio: `Nuevo integrante de la tripulación de Grand Line Tattoo Studio especializado en ${newRole}.`,
      portrait: "/crew/mateo-portrait.jpg",
      followers: followersNum,
      bountyPerFollower: currentMultiplier,
      specialties: ["Custom Tattoo", "Grand Line Crew", "Anime"],
      accentColor: "#A855F7",
      experienceYears: 3,
      tattoosCompleted: 180,
      availability: "Agenda abierta",
      socials: {
        instagram: "@grandline.tattoo",
        instagramUrl: "https://instagram.com/grandline.tattoo",
        whatsappMessage: `¡Hola ${newName}! Vi tu cartel WANTED en Grand Line Tattoo Studio y quiero agendar.`,
      },
      stats: [
        { label: "Línea & Precisión", value: 94 },
        { label: "Diseño Custom", value: 95 },
        { label: "Sombreado", value: 91 },
        { label: "Estilo Anime", value: 93 },
      ],
      portfolio: [
        {
          id: `${id}-p1`,
          title: "Flash Grand Line Custom",
          style: "Custom Ink",
          image: "/flash/compass-skull-waves.jpg",
          hours: "3 hrs",
        },
      ],
      isVerifiedOriginalCrew: false,
    });
    setNewName("");
  };

  return (
    <section id="tripulacion" className="relative py-20 sm:py-24 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/12 border border-amber-400/30 text-amber-300 text-xs font-bold tracking-widest uppercase">
              <Instagram className="w-3.5 h-3.5" />
              Carteles WANTED · Recompensa Ligada a Seguidores
            </div>
            <h2 className="font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold text-white leading-tight">
              Conoce a la{" "}
              <span className="bg-gradient-to-r from-[#F5B731] to-[#C084FC] bg-clip-text text-transparent">
                Tripulación
              </span>
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
              Cada cartel calcula su recompensa en <strong className="text-amber-300">Berries (฿)</strong>{" "}
              dinámicamente según los seguidores en Instagram del artista{" "}
              <span className="font-mono text-xs text-purple-300">
                (1 seguidor = ฿{currentMultiplier.toLocaleString("en-US")})
              </span>
              . Toca cualquier cartel para ver su expediente completo, portafolio y redes.
            </p>
          </div>

          {/* Live Sync Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onSyncInstagram}
              disabled={isSyncing}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#7C3AED] hover:from-[#A855F7] hover:to-[#9333EA] text-white text-xs font-bold shadow-[0_0_24px_rgba(147,51,234,0.35)] transition-all cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`} />
              {isSyncing ? "Sincronizando IG..." : "Sincronizar Seguidores IG"}
            </button>

            <button
              type="button"
              onClick={onToggleLivePulse}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                livePulseEnabled
                  ? "bg-emerald-500/18 border-emerald-400/40 text-emerald-300"
                  : "bg-white/6 border-white/12 text-zinc-300 hover:bg-white/10"
              }`}
            >
              <Radio className={`w-3.5 h-3.5 ${livePulseEnabled ? "animate-pulse" : ""}`} />
              Pulso en Vivo: {livePulseEnabled ? "ON" : "OFF"}
            </button>

            <button
              type="button"
              onClick={() => setCaptainDrawerOpen((v) => !v)}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                captainDrawerOpen
                  ? "bg-amber-400/20 border-amber-400/50 text-amber-200"
                  : "bg-white/6 border-white/12 text-zinc-300 hover:bg-white/10"
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              Panel del Capitán
            </button>
          </div>
        </div>

        {/* Sync Status Strip */}
        {lastSyncNote && (
          <div className="mb-6 flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/10 border border-purple-400/20 text-xs text-purple-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{lastSyncNote}</span>
          </div>
        )}

        {/* Captain's Bounty Control Panel (Studio Admin / Live Follower Simulator) */}
        {captainDrawerOpen && (
          <div className="mb-10 rounded-3xl glass-deck border-amber-400/30 p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h3 className="font-[family-name:var(--font-syne)] font-bold text-lg text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Bitácora del Capitán · Control de Seguidores y Recompensas
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Edita los seguidores en vivo o cambia el multiplicador de Berries para ver los
                  carteles WANTED actualizarse instantáneamente.
                </p>
              </div>
              <button
                type="button"
                onClick={onResetCrew}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs text-zinc-300 font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restablecer valores
              </button>
            </div>

            {/* Multiplier Selector */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                Valor por Seguidor:
              </span>
              {[1000, 5000, 10000, 25000].map((mult) => (
                <button
                  key={mult}
                  type="button"
                  onClick={() => onUpdateMultiplier(mult)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors cursor-pointer ${
                    currentMultiplier === mult
                      ? "bg-amber-400 text-black border-amber-300"
                      : "bg-white/5 text-zinc-300 border-white/10 hover:bg-white/10"
                  }`}
                >
                  ฿{mult.toLocaleString("en-US")} / seg
                </button>
              ))}
            </div>

            {/* Live Sliders per Artist */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {crew.map((artist) => {
                const liveBounty = calculateBounty(artist.followers, artist.bountyPerFollower);
                return (
                  <div
                    key={artist.id}
                    className="rounded-2xl bg-black/35 border border-white/10 p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white truncate">{artist.name}</span>
                      <span className="text-[11px] font-mono text-amber-300 font-bold">
                        ฿{(liveBounty / 1_000_000).toFixed(2)}M
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="range"
                        min={500}
                        max={12000}
                        step={10}
                        value={artist.followers}
                        onChange={(e) =>
                          onUpdateArtistFollowers(artist.id, Number(e.target.value))
                        }
                        className="w-full cursor-pointer"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                      <span>IG: {artist.followers.toLocaleString("en-US")} seg</span>
                      <button
                        type="button"
                        onClick={() => onBoostFollower(artist.id, 100)}
                        className="text-purple-300 hover:text-purple-200 font-bold cursor-pointer"
                      >
                        +100
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add New Crew Member Mini-Form */}
            <form
              onSubmit={handleCreateCrew}
              className="pt-4 border-t border-white/10 grid sm:grid-cols-12 gap-3 items-end"
            >
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">
                  Nuevo Tatuador / Artista
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ej. Diego Monkey"
                  className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-400"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">
                  Especialidad
                </label>
                <input
                  type="text"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/15 text-sm text-white focus:outline-none focus:border-purple-400"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">
                  Seguidores IG
                </label>
                <input
                  type="number"
                  min={100}
                  value={newFollowers}
                  onChange={(e) => setNewFollowers(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/15 text-sm font-mono text-white focus:outline-none focus:border-purple-400"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-zinc-400 uppercase mb-1">
                  Motivo Wanted
                </label>
                <input
                  type="text"
                  value={newCrime}
                  onChange={(e) => setNewCrime(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-black/45 border border-white/15 text-xs text-white focus:outline-none focus:border-purple-400"
                />
              </div>
              <div className="sm:col-span-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Reclutar
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Style Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeFilter === tab.id
                  ? "bg-white text-black shadow-lg"
                  : "bg-white/6 text-zinc-300 hover:bg-white/12 border border-white/8"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Wanted Posters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 sm:gap-7">
          {filteredCrew.map((artist) => (
            <WantedPosterCard
              key={artist.id}
              artist={artist}
              onSelect={onSelectArtist}
              onBoostFollower={onBoostFollower}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
