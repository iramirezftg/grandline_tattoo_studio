"use client";

import { useEffect, useState } from "react";
import {
  Calculator,
  Clock,
  Instagram,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  MapPin,
  Ticket,
  X,
} from "lucide-react";
import { CrewArtist, STUDIO_INFO, buildWhatsAppLink } from "@/data/studio";
import { UnlockedVoucher } from "@/data/loyalty";
import { AnimatedCounter } from "./AnimatedCounter";

interface TreasureQuoteSectionProps {
  crew: CrewArtist[];
  externalZone?: { zoneLabel: string; isPiercing: boolean; nonce: number } | null;
  vouchers: UnlockedVoucher[];
  activeVoucherId: string | null;
  onSelectVoucher: (voucherId: string | null) => void;
}

const SERVICE_TYPES = [
  { id: "tattoo", label: "Tatuaje Custom / Anime", baseMxn: 1200 },
  { id: "flash", label: "Flash Grand Line", baseMxn: 950 },
  { id: "piercing", label: "Perforación & Ear Styling", baseMxn: 450 },
];

const BODY_ZONES = [
  { label: "Antebrazo", mult: 1.0 },
  { label: "Hombro / Brazo", mult: 1.15 },
  { label: "Espalda / Pecho", mult: 1.35 },
  { label: "Muñeca / Tobillo", mult: 0.85 },
  { label: "Pierna / Gemelo", mult: 1.1 },
  { label: "Oreja / Septum / Facial", mult: 0.7 },
];

const COMPLEXITY = [
  { id: "fine", label: "Fineline / Minimal", mult: 1.0, hoursBase: 1.5 },
  { id: "blackwork", label: "Blackwork / Manga", mult: 1.35, hoursBase: 2.5 },
  { id: "color", label: "Full Color / Cómic", mult: 1.65, hoursBase: 3.5 },
];

export function TreasureQuoteSection({
  crew,
  externalZone,
  vouchers,
  activeVoucherId,
  onSelectVoucher,
}: TreasureQuoteSectionProps) {
  const [serviceId, setServiceId] = useState("tattoo");
  const [zone, setZone] = useState(BODY_ZONES[0].label);
  const [sizeCm, setSizeCm] = useState(14);
  const [complexityId, setComplexityId] = useState("blackwork");
  const [artistName, setArtistName] = useState(crew[0]?.name || "GABRIEL ZAMORA");
  const [ideaNotes, setIdeaNotes] = useState("");

  useEffect(() => {
    if (!externalZone) return;
    setZone(externalZone.zoneLabel);
    if (externalZone.isPiercing) {
      setServiceId("piercing");
      setArtistName("KARLA ALARCÓN");
    } else {
      setServiceId((prev) => (prev === "piercing" ? "tattoo" : prev));
    }
  }, [externalZone]);

  const service = SERVICE_TYPES.find((s) => s.id === serviceId) || SERVICE_TYPES[0];
  const zoneObj = BODY_ZONES.find((z) => z.label === zone) || BODY_ZONES[0];
  const compObj = COMPLEXITY.find((c) => c.id === complexityId) || COMPLEXITY[1];

  const activeVoucher = vouchers.find((v) => v.id === activeVoucherId) || null;
  const discountRate = activeVoucher ? activeVoucher.discountPercent / 100 : 0;

  const isPiercing = serviceId === "piercing";
  const rawEstimate = isPiercing
    ? Math.round((service.baseMxn + (sizeCm > 15 ? 350 : 150)) / 50) * 50
    : Math.round(((service.baseMxn + sizeCm * 95) * zoneObj.mult * compObj.mult) / 50) * 50;

  const baseMinMxn = Math.max(450, rawEstimate - (isPiercing ? 100 : 250));
  const baseMaxMxn = rawEstimate + (isPiercing ? 250 : 450);

  const minMxn = Math.round((baseMinMxn * (1 - discountRate)) / 10) * 10;
  const maxMxn = Math.round((baseMaxMxn * (1 - discountRate)) / 10) * 10;

  const berryEquivalent = Math.round(rawEstimate * (1 - discountRate)) * 1000;
  const estHours = isPiercing
    ? "30 – 45 min"
    : `${Math.max(1, Math.round(compObj.hoursBase + sizeCm / 12))} – ${Math.max(
        2,
        Math.round(compObj.hoursBase + sizeCm / 8)
      )} hrs`;

  const whatsappSummary = `¡Hola Grand Line Tattoo Studio! Quiero cotizar y agendar:\n• Servicio: ${service.label}\n• Artista: ${artistName}\n• Zona: ${zone}\n${
    !isPiercing ? `• Tamaño aprox: ${sizeCm} cm\n• Estilo: ${compObj.label}\n` : ""
  }${
    activeVoucher
      ? `• Cupón Club VIP: ${activeVoucher.code} (${activeVoucher.title})\n`
      : ""
  }• Estimado web: $${minMxn.toLocaleString("en-US")} – $${maxMxn.toLocaleString("en-US")} MXN${
    ideaNotes.trim() ? `\n• Mi idea: ${ideaNotes.trim()}` : ""
  }`;

  return (
    <section
      id="cotizador"
      className="relative py-20 sm:py-28 border-t border-white/8 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 text-xs font-bold tracking-widest uppercase">
            <Calculator className="w-3.5 h-3.5" />
            Cotizador del Tesoro · Reserva Directa
          </div>
          <h2 className="font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold text-white">
            Calcula tu próxima{" "}
            <span className="bg-gradient-to-r from-[#F5B731] to-[#A855F7] bg-clip-text text-transparent">
              travesía
            </span>
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base">
            Arma tu cotización interactiva en segundos, aplica tus cupones del Club de Fidelidad y
            mándala lista por WhatsApp al estudio.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-7 items-stretch">
          {/* Left Interactive Quote Builder */}
          <div className="lg:col-span-7 rounded-3xl glass-deck p-5 sm:p-7 space-y-5">
            {/* Service Type */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                1. Tipo de experiencia
              </label>
              <div className="grid sm:grid-cols-3 gap-2.5">
                {SERVICE_TYPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setServiceId(s.id);
                      if (s.id === "piercing") {
                        setZone("Oreja / Septum / Facial");
                        setArtistName("KARLA ALARCÓN");
                      }
                    }}
                    className={`p-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      serviceId === s.id
                        ? "bg-purple-600/25 border-purple-400 text-white"
                        : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Body Zone */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                2. Zona corporal
              </label>
              <div className="flex flex-wrap gap-2">
                {BODY_ZONES.map((z) => (
                  <button
                    key={z.label}
                    type="button"
                    onClick={() => setZone(z.label)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      zone === z.label
                        ? "bg-amber-400 text-black border-amber-300 font-extrabold"
                        : "bg-white/5 border-white/10 text-zinc-300 hover:bg-white/12"
                    }`}
                  >
                    {z.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Size & Style (for tattoos) */}
            {!isPiercing && (
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-black/35 border border-white/10 p-4 space-y-2">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-zinc-300">3. Tamaño aproximado</span>
                    <span className="font-mono text-purple-300">{sizeCm} cm</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={35}
                    value={sizeCm}
                    onChange={(e) => setSizeCm(Number(e.target.value))}
                    className="w-full cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-zinc-500">
                    <span>Mini (5cm)</span>
                    <span>Medio (15cm)</span>
                    <span>Manga (35cm)</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-zinc-300">
                    4. Estilo / Complejidad
                  </label>
                  <div className="grid gap-1.5">
                    {COMPLEXITY.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setComplexityId(c.id)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold text-left border transition-colors cursor-pointer ${
                          complexityId === c.id
                            ? "bg-purple-600/25 border-purple-400 text-white"
                            : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Preferred Artist & Idea */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Tripulante Preferido
                </label>
                <select
                  value={artistName}
                  onChange={(e) => setArtistName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm font-bold text-white focus:outline-none focus:border-purple-400"
                >
                  {crew.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  <option value="Cualquier tripulante disponible">
                    Cualquier tripulante disponible
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Cuéntanos tu idea (Opcional)
                </label>
                <input
                  type="text"
                  value={ideaNotes}
                  onChange={(e) => setIdeaNotes(e.target.value)}
                  placeholder="Ej. Luffy Gear 5 o 2 perforaciones helix"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-400"
                />
              </div>
            </div>

            {/* Loyalty Voucher Selector Bar */}
            {vouchers.length > 0 && (
              <div className="rounded-2xl bg-purple-500/10 border border-purple-400/30 p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                    <Ticket className="w-4 h-4" />
                    Aplicar Premio del Club de Fidelidad
                  </span>
                  {activeVoucher && (
                    <button
                      type="button"
                      onClick={() => onSelectVoucher(null)}
                      className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-3 h-3" /> Quitar
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {vouchers.map((v) => {
                    const selected = activeVoucherId === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => onSelectVoucher(selected ? null : v.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                          selected
                            ? "bg-emerald-400 text-black border-emerald-300"
                            : "bg-black/40 text-zinc-200 border-white/15 hover:border-amber-400/50"
                        }`}
                      >
                        {v.code} · {v.discountPercent > 0 ? `-${v.discountPercent}%` : v.title}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Live Estimate Result Bar */}
            <div className="rounded-2xl bg-gradient-to-r from-[#1A132A] via-[#171625] to-[#231B12] border border-amber-400/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-widest text-amber-300 font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {activeVoucher
                    ? `Estimado con Cupón ${activeVoucher.code}`
                    : "Estimado Aproximado"}
                </div>
                <div className="mt-1 flex flex-wrap items-baseline gap-2">
                  <div className="font-[family-name:var(--font-mono)] text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    ${minMxn.toLocaleString("en-US")} – ${maxMxn.toLocaleString("en-US")}{" "}
                    <span className="text-sm text-zinc-400">MXN</span>
                  </div>
                  {activeVoucher && activeVoucher.discountPercent > 0 && (
                    <span className="text-xs font-mono line-through text-zinc-500">
                      ${baseMinMxn.toLocaleString("en-US")} – ${baseMaxMxn.toLocaleString("en-US")}
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-300">
                  <span className="inline-flex items-center gap-1 text-amber-300 font-mono font-bold tabular-nums">
                    ฿ <AnimatedCounter value={berryEquivalent} />- Berries
                  </span>
                  <span className="inline-flex items-center gap-1 text-purple-300">
                    <Clock className="w-3.5 h-3.5" /> {estHours}
                  </span>
                </div>
              </div>

              <a
                href={buildWhatsAppLink(whatsappSummary)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-[#052016] font-extrabold text-sm shadow-lg transition-all shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                Reservar por WhatsApp
              </a>
            </div>
          </div>

          {/* Right Official Studio World Map Card & Rules */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Real Studio World Map Banner */}
            <div className="rounded-3xl overflow-hidden border border-amber-400/35 bg-[#12121A] shadow-2xl">
              <img
                src="/brand/banner-world-map.jpg"
                alt="Grand Line Tattoo Studio mapa mundial oficial con Instagram @grandline.tattoo y WhatsApp 785 688 1665"
                className="w-full h-auto object-cover"
              />
              <div className="p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold">
                    <MapPin className="w-3.5 h-3.5" />
                    {STUDIO_INFO.location}
                  </span>
                  <span>{STUDIO_INFO.hours}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <a
                    href={STUDIO_INFO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 border border-pink-400/30 text-pink-200 text-xs font-bold transition-colors"
                  >
                    <Instagram className="w-4 h-4" />
                    {STUDIO_INFO.instagramHandle}
                  </a>
                  <a
                    href={buildWhatsAppLink(
                      "¡Hola Grand Line Tattoo Studio! Quiero agendar una cita."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-200 text-xs font-bold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    {STUDIO_INFO.whatsappDisplay}
                  </a>
                </div>
              </div>
            </div>

            {/* Studio Safety / Aftercare Rules */}
            <div className="rounded-3xl glass-deck p-5 space-y-3 flex-1">
              <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-purple-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Código del Barco · Higiene y Garantía
              </div>
              <ul className="space-y-2 text-xs text-zinc-300 leading-relaxed">
                <li className="flex gap-2">
                  <span className="text-amber-400 font-bold">✦</span>
                  <span>
                    Material 100% estéril desechable, cartuchos sellados y tintas veganas
                    certificadas.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-amber-400 font-bold">✦</span>
                  <span>
                    Joyería de titanio grado implante ASTM F-136 para todas las perforaciones con
                    Karla.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-amber-400 font-bold">✦</span>
                  <span>
                    Diseños personalizados previos a tu cita y guía completa de cuidados
                    post-sesión.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
