"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Award,
  CheckCircle2,
  Compass,
  Crown,
  Gift,
  Lock,
  Sparkles,
  Stamp,
  Ticket,
  ArrowRight,
  Edit3,
  Check,
} from "lucide-react";
import {
  ISLAND_STAMP_TIERS,
  LOYALTY_MISSIONS,
  PiratePassportState,
  WHEEL_PRIZES,
  WheelPrize,
  getPirateLoyaltyRank,
} from "@/data/loyalty";
import { AnimatedCounter } from "./AnimatedCounter";

interface LoyaltyPassportSectionProps {
  passport: PiratePassportState;
  onUpdateAlias: (alias: string) => void;
  onClaimStudioStamp: (code: string) => { ok: boolean; message: string };
  onCompleteWheelSpin: (prize: WheelPrize) => void;
  onApplyVoucherToQuote: (voucherId: string) => void;
}

export function LoyaltyPassportSection({
  passport,
  onUpdateAlias,
  onClaimStudioStamp,
  onCompleteWheelSpin,
  onApplyVoucherToQuote,
}: LoyaltyPassportSectionProps) {
  const [editingAlias, setEditingAlias] = useState(false);
  const [aliasDraft, setAliasDraft] = useState(passport.pirateAlias);
  const [stampCode, setStampCode] = useState("");
  const [stampFeedback, setStampFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  // Spin Wheel State
  const [wheelRotation, setWheelRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastWonPrize, setLastWonPrize] = useState<WheelPrize | null>(null);

  const rank = getPirateLoyaltyRank(passport.berriesXp, passport.studioStamps);
  const completedCount = passport.completedMissions.length;
  const totalMissions = LOYALTY_MISSIONS.length;

  const handleSaveAlias = () => {
    const cleaned = aliasDraft.trim().toUpperCase().slice(0, 22);
    if (cleaned) onUpdateAlias(cleaned);
    setEditingAlias(false);
  };

  const handleStampSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onClaimStudioStamp(stampCode);
    setStampFeedback(res);
    if (res.ok) setStampCode("");
  };

  const handleSpinWheel = () => {
    if (isSpinning || passport.spinsAvailable <= 0) return;

    const sliceCount = WHEEL_PRIZES.length;
    const sliceDeg = 360 / sliceCount;
    const winnerIdx = Math.floor(Math.random() * sliceCount);
    const prize = WHEEL_PRIZES[winnerIdx];

    // Pointer is at top (0 deg). Center of slice `winnerIdx` is at (winnerIdx + 0.5) * sliceDeg.
    // To land slice center under top pointer, rotate clockwise so final angle % 360 === 360 - centerDeg.
    const centerDeg = (winnerIdx + 0.5) * sliceDeg;
    const targetMod = (360 - centerDeg + 360) % 360;
    const currentMod = ((wheelRotation % 360) + 360) % 360;
    const deltaToTarget = (targetMod - currentMod + 360) % 360;
    const fullTurns = 5 * 360;
    const nextRotation = wheelRotation + fullTurns + deltaToTarget;

    setIsSpinning(true);
    setLastWonPrize(null);
    setWheelRotation(nextRotation);

    setTimeout(() => {
      setIsSpinning(false);
      setLastWonPrize(prize);
      onCompleteWheelSpin(prize);
    }, 4300);
  };

  return (
    <section
      id="club-fidelidad"
      className="relative py-20 sm:py-28 border-t border-white/8 scroll-mt-24 overflow-hidden"
    >
      <div className="absolute -left-24 top-24 w-[420px] h-[420px] rounded-full bg-purple-600/15 blur-[130px] pointer-events-none" />
      <div className="absolute -right-24 bottom-20 w-[380px] h-[380px] rounded-full bg-amber-500/10 blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/12 border border-amber-400/35 text-amber-300 text-xs font-bold tracking-widest uppercase">
              <Crown className="w-3.5 h-3.5" />
              Club de Fidelidad · Pasaporte Pirata Grand Line
            </div>
            <h2 className="font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold text-white leading-tight">
              Tu lealtad te premia con{" "}
              <span className="bg-gradient-to-r from-[#F5B731] via-[#C084FC] to-[#A855F7] bg-clip-text text-transparent">
                tesoros reales
              </span>
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
              Acumula <strong className="text-amber-300">Sellos de Isla</strong> en cada visita al
              estudio, completa misiones interactivas en esta web y gira el{" "}
              <strong className="text-purple-300">Timón del Tesoro</strong> para desbloquear
              descuentos directos aplicables en tu cotización por WhatsApp.
            </p>
          </div>

          {/* Live Pirate Passport Status Badge */}
          <div className="rounded-2xl glass-deck border-amber-400/30 p-4 flex flex-wrap sm:flex-nowrap items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#9333EA] to-[#F5B731] flex items-center justify-center text-black shadow-lg shrink-0">
              <Crown className="w-6 h-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                {editingAlias ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      maxLength={22}
                      value={aliasDraft}
                      onChange={(e) => setAliasDraft(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSaveAlias()}
                      className="w-40 px-2 py-1 rounded-lg bg-black/60 border border-amber-400/50 text-xs font-bold uppercase text-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveAlias}
                      aria-label="Guardar apodo"
                      className="p-1 rounded-lg bg-emerald-500 text-black cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAliasDraft(passport.pirateAlias);
                      setEditingAlias(true);
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-extrabold text-white hover:text-amber-300 transition-colors cursor-pointer truncate"
                    title="Editar tu nombre de pirata"
                  >
                    <span className="truncate">{passport.pirateAlias}</span>
                    <Edit3 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  </button>
                )}
              </div>
              <div
                className="text-[11px] font-extrabold uppercase tracking-wider mt-0.5"
                style={{ color: rank.badgeColor }}
              >
                {rank.rankTitle}
              </div>
              <div className="mt-1.5 flex items-center gap-2">
                <div className="w-28 sm:w-36 h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    style={{ width: `${rank.progressPercent}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#9333EA] to-[#F5B731] transition-all duration-500"
                  />
                </div>
                <span className="font-mono text-xs font-bold text-amber-300 whitespace-nowrap">
                  ฿ <AnimatedCounter value={passport.berriesXp} />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-Column Interactive Loyalty Deck */}
        <div className="grid lg:grid-cols-12 gap-7 items-start">
          {/* LEFT COLUMN (7 cols): 6-Island Loyalty Stamp Card + Interactive Missions */}
          <div className="lg:col-span-7 space-y-6">
            {/* 6-Island Studio Stamp Map */}
            <div className="rounded-3xl glass-deck border-amber-400/25 p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-[family-name:var(--font-syne)] font-bold text-lg text-white flex items-center gap-2">
                    <Stamp className="w-5 h-5 text-amber-400" />
                    Mapa de Fidelidad · {passport.studioStamps}/6 Islas Selladas
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Cada tatuaje o perforación en el estudio sella una nueva isla y desbloquea su
                    recompensa permanente.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/30 text-[11px] font-mono font-bold text-purple-200">
                  Próximo nivel: {rank.nextRankTitle}
                </span>
              </div>

              {/* 6 Responsive Island Stamp Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {ISLAND_STAMP_TIERS.map((tier) => {
                  const unlocked = passport.studioStamps >= tier.stampNumber;
                  const isNext = passport.studioStamps + 1 === tier.stampNumber;

                  return (
                    <div
                      key={tier.stampNumber}
                      className={`relative rounded-2xl p-3.5 border transition-all ${
                        unlocked
                          ? "bg-gradient-to-br from-amber-400/15 via-purple-600/15 to-transparent border-amber-400/45 shadow-[0_0_24px_rgba(245,183,49,0.12)]"
                          : isNext
                          ? "bg-white/[0.05] border-purple-400/40 border-dashed"
                          : "bg-black/30 border-white/10 opacity-75"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400">
                          {tier.seaTag}
                        </span>
                        {unlocked ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] font-extrabold">
                            <CheckCircle2 className="w-3 h-3" />
                            SELLADA
                          </span>
                        ) : (
                          <Lock className="w-3.5 h-3.5 text-zinc-500" />
                        )}
                      </div>

                      <div className="mt-1.5 font-[family-name:var(--font-cinzel)] font-black text-sm text-amber-200">
                        {tier.islandName}
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-white leading-snug">
                        {tier.perkTitle}
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-400 leading-snug">
                        {tier.perkDetail}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Studio Session Stamp Code Redemption */}
              <form
                onSubmit={handleStampSubmit}
                className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
              >
                <input
                  type="text"
                  value={stampCode}
                  onChange={(e) => setStampCode(e.target.value)}
                  placeholder="Código de visita en estudio (prueba: GRANDLINE)"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs sm:text-sm font-mono uppercase text-white placeholder:text-zinc-500 placeholder:normal-case focus:outline-none focus:border-amber-400"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Sellar Isla
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = onClaimStudioStamp("GRANDLINE");
                      setStampFeedback(res);
                    }}
                    className="px-3 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-zinc-200 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Probar Sello
                  </button>
                </div>
              </form>

              {stampFeedback && (
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold border ${
                    stampFeedback.ok
                      ? "bg-emerald-500/12 border-emerald-400/35 text-emerald-200"
                      : "bg-red-500/12 border-red-400/30 text-red-200"
                  }`}
                >
                  {stampFeedback.message}
                </div>
              )}
            </div>

            {/* Interactive App Missions Checklist */}
            <div className="rounded-3xl glass-deck p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-[family-name:var(--font-syne)] font-bold text-base text-white flex items-center gap-2">
                    <Award className="w-4 h-4 text-purple-400" />
                    Misiones Interactivas ({completedCount}/{totalMissions})
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Explora la app para subir tu rango pirata. ¡Al completar 3 misiones ganas{" "}
                    <strong className="text-amber-300">+1 giro extra</strong> en la ruleta!
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-purple-300">
                  {Math.round((completedCount / totalMissions) * 100)}%
                </span>
              </div>

              <div className="grid sm:grid-cols-2 gap-2.5">
                {LOYALTY_MISSIONS.map((m) => {
                  const done = passport.completedMissions.includes(m.id);
                  return (
                    <a
                      key={m.id}
                      href={m.targetHref}
                      className={`group flex items-start gap-3 p-3 rounded-2xl border transition-all ${
                        done
                          ? "bg-emerald-500/10 border-emerald-400/30"
                          : "bg-white/[0.03] hover:bg-purple-500/12 border-white/10 hover:border-purple-400/35"
                      }`}
                    >
                      <div
                        className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                          done
                            ? "bg-emerald-400 text-black"
                            : "border border-zinc-500 text-zinc-500 group-hover:border-purple-400"
                        }`}
                      >
                        {done ? (
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        ) : (
                          <ArrowRight className="w-3 h-3" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-bold truncate ${
                              done ? "text-emerald-200 line-through opacity-85" : "text-white"
                            }`}
                          >
                            {m.title}
                          </span>
                          <span className="font-mono text-[10px] font-bold text-amber-300 shrink-0">
                            +฿{(m.rewardBerries / 1_000_000).toFixed(1)}M
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5 leading-snug">
                          {m.description}
                        </p>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN (5 cols): Interactive Spinning Pirate Wheel + Voucher Chest */}
          <div className="lg:col-span-5 space-y-6">
            {/* Spinning Treasure Wheel Card */}
            <div className="rounded-3xl glass-deck border-purple-500/35 p-5 sm:p-6 flex flex-col items-center text-center space-y-5">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-amber-300">
                  <Sparkles className="w-3.5 h-3.5" />
                  Timón del Tesoro · Gira y Gana
                </div>
                <h3 className="mt-1 font-[family-name:var(--font-syne)] text-xl sm:text-2xl font-extrabold text-white">
                  Ruleta de Recompensas
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Tienes{" "}
                  <strong className="text-amber-300 font-mono">
                    {passport.spinsAvailable} {passport.spinsAvailable === 1 ? "giro" : "giros"}
                  </strong>{" "}
                  disponibles. ¡Cada premio genera un cupón real para WhatsApp!
                </p>
              </div>

              {/* Crisp Responsive SVG Spinning Wheel */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center">
                {/* Top Pointer Triangle */}
                <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 drop-shadow-[0_4px_10px_rgba(245,183,49,0.85)]">
                  <div className="w-0 h-0 border-l-[11px] border-l-transparent border-r-[11px] border-r-transparent border-t-[20px] border-t-amber-300" />
                </div>

                {/* Outer Gold Compass Rim */}
                <div className="absolute inset-0 rounded-full border-[5px] border-amber-400/60 shadow-[0_0_50px_rgba(147,51,234,0.38)] pointer-events-none" />

                <motion.svg
                  viewBox="0 0 300 300"
                  animate={{ rotate: wheelRotation }}
                  transition={{ duration: 4.2, ease: [0.12, 0.88, 0.22, 1] }}
                  className="w-[94%] h-[94%] rounded-full"
                >
                  {WHEEL_PRIZES.map((prize, i) => {
                    const count = WHEEL_PRIZES.length;
                    const startAngle = (i * 360) / count - 90;
                    const endAngle = ((i + 1) * 360) / count - 90;
                    const midAngle = (startAngle + endAngle) / 2;

                    const rad = (deg: number) => (deg * Math.PI) / 180;
                    const x1 = 150 + 145 * Math.cos(rad(startAngle));
                    const y1 = 150 + 145 * Math.sin(rad(startAngle));
                    const x2 = 150 + 145 * Math.cos(rad(endAngle));
                    const y2 = 150 + 145 * Math.sin(rad(endAngle));

                    const tx = 150 + 92 * Math.cos(rad(midAngle));
                    const ty = 150 + 92 * Math.sin(rad(midAngle));

                    return (
                      <g key={prize.id}>
                        <path
                          d={`M150,150 L${x1},${y1} A145,145 0 0,1 ${x2},${y2} Z`}
                          fill={prize.color}
                          stroke="#0D0E17"
                          strokeWidth="2.5"
                        />
                        <text
                          x={tx}
                          y={ty}
                          fill="#FFFFFF"
                          fontSize="11.5"
                          fontWeight="800"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${midAngle + 90}, ${tx}, ${ty})`}
                        >
                          {prize.shortLabel}
                        </text>
                      </g>
                    );
                  })}
                  <circle
                    cx="150"
                    cy="150"
                    r="28"
                    fill="#0D0E17"
                    stroke="#F5B731"
                    strokeWidth="4"
                  />
                </motion.svg>

                {/* Center Spin Button */}
                <button
                  type="button"
                  onClick={handleSpinWheel}
                  disabled={isSpinning || passport.spinsAvailable <= 0}
                  aria-label="Girar ruleta de premios"
                  className="absolute z-10 w-14 h-14 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 hover:from-amber-200 hover:to-amber-400 disabled:opacity-50 text-black font-black text-[11px] uppercase tracking-wider shadow-xl flex items-center justify-center cursor-pointer transition-transform active:scale-95"
                >
                  <Compass className={`w-6 h-6 ${isSpinning ? "animate-spin" : ""}`} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleSpinWheel}
                disabled={isSpinning || passport.spinsAvailable <= 0}
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#9333EA] via-[#7C3AED] to-[#D97706] hover:brightness-110 disabled:opacity-50 text-white font-extrabold text-sm shadow-lg transition-all cursor-pointer"
              >
                {isSpinning
                  ? "Girando el Timón..."
                  : passport.spinsAvailable > 0
                  ? "¡Girar Ruleta de Premios!"
                  : "Completa misiones o sella islas para ganar más giros"}
              </button>

              {lastWonPrize && (
                <div className="w-full rounded-2xl bg-amber-400/15 border border-amber-400/45 p-3.5 text-left space-y-1">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Gift className="w-4 h-4" />
                    ¡Premio añadido a tu Cofre!
                  </div>
                  <div className="text-sm font-extrabold text-white">{lastWonPrize.label}</div>
                  <div className="text-[11px] text-amber-200/80">
                    +฿{lastWonPrize.bonusBerries.toLocaleString("en-US")} Berries XP acreditados.
                  </div>
                </div>
              )}
            </div>

            {/* Unlocked Vouchers Chest */}
            <div className="rounded-3xl glass-deck p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-syne)] font-bold text-sm text-white flex items-center gap-2">
                  <Ticket className="w-4 h-4 text-amber-400" />
                  Tu Cofre de Cupones ({passport.vouchers.length})
                </h3>
                <span className="text-[11px] text-zinc-400">Listos para cotizador</span>
              </div>

              {passport.vouchers.length === 0 ? (
                <div className="rounded-2xl bg-black/30 border border-dashed border-white/12 p-4 text-center text-xs text-zinc-400">
                  Gira la ruleta o sella tu segunda isla para desbloquear tu primer cupón de
                  descuento aplicable al instante.
                </div>
              ) : (
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {passport.vouchers.map((v) => {
                    const isActive = passport.activeVoucherId === v.id;
                    return (
                      <div
                        key={v.id}
                        className={`rounded-2xl p-3 border flex items-center justify-between gap-3 ${
                          isActive
                            ? "bg-emerald-500/15 border-emerald-400/45"
                            : "bg-white/[0.04] border-white/10"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-extrabold text-amber-300">
                              {v.code}
                            </span>
                            {v.discountPercent > 0 && (
                              <span className="px-1.5 py-0.5 rounded bg-purple-500/25 text-purple-200 text-[10px] font-bold">
                                -{v.discountPercent}%
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-bold text-white truncate mt-0.5">
                            {v.title}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onApplyVoucherToQuote(v.id)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold shrink-0 transition-colors cursor-pointer ${
                            isActive
                              ? "bg-emerald-400 text-black"
                              : "bg-purple-600 hover:bg-purple-500 text-white"
                          }`}
                        >
                          {isActive ? "Aplicado ✓" : "Usar Cupón"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
