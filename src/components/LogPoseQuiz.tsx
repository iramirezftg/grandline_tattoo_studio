"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Compass, Sparkles, RotateCcw, Camera, UserCheck } from "lucide-react";

interface LogPoseQuizProps {
  onTryFlashInLab: (flashId: string) => void;
  onOpenArtistById: (artistId: string) => void;
  onQuizCompleted?: () => void;
}

type ArchetypeKey = "anime" | "piercing" | "blackwork" | "fineline";

interface QuizQuestion {
  question: string;
  options: {
    label: string;
    subtitle: string;
    archetype: ArchetypeKey;
    angle: number;
  }[];
}

const QUESTIONS: QuizQuestion[] = [
  {
    question: "Si zarparas hoy al Nuevo Mundo, ¿qué llevarías marcado en tu piel?",
    options: [
      {
        label: "Una escena épica de Anime o Cómic",
        subtitle: "Paneles con fuerza, movimiento y nostalgia otaku",
        archetype: "anime",
        angle: 35,
      },
      {
        label: "Joyería brutal & curaduría estética",
        subtitle: "Oreja curada, septum y estilo animal print atrevido",
        archetype: "piercing",
        angle: 120,
      },
      {
        label: "Blackwork intenso & símbolos oscuros",
        subtitle: "Contraste alto, dotwork y vibra pirata",
        archetype: "blackwork",
        angle: 215,
      },
      {
        label: "Línea súper fina, delicada y elegante",
        subtitle: "Símbolos sutiles, botánica o brújulas minimalistas",
        archetype: "fineline",
        angle: 310,
      },
    ],
  },
  {
    question: "¿Qué energía de Haki te representa mejor?",
    options: [
      {
        label: "Haki del Rey · Protagonista total",
        subtitle: "Piezas llamativas que roban miradas",
        archetype: "anime",
        angle: 65,
      },
      {
        label: "Glamour Rebelde · Brillo letal",
        subtitle: "Detalles metálicos, titanio y personalidad única",
        archetype: "piercing",
        angle: 155,
      },
      {
        label: "Haki de Armadura · Negro sólido",
        subtitle: "Tinta negra profunda y trazos afilados",
        archetype: "blackwork",
        angle: 245,
      },
      {
        label: "Haki de Observación · Precisión pura",
        subtitle: "Detalles microscópicos y armonía visual",
        archetype: "fineline",
        angle: 335,
      },
    ],
  },
  {
    question: "¿En qué zona te imaginas tu próxima parada?",
    options: [
      {
        label: "Antebrazo o media manga",
        subtitle: "Lienzo protagónico para lucirlo diario",
        archetype: "anime",
        angle: 20,
      },
      {
        label: "Oreja (Helix/Conch) o Facial",
        subtitle: "Transformación instantánea sin sesiones largas",
        archetype: "piercing",
        angle: 110,
      },
      {
        label: "Hombro, brazo o espalda",
        subtitle: "Espacio amplio para sombras y grabado",
        archetype: "blackwork",
        angle: 200,
      },
      {
        label: "Muñeca, clavícula o esternón",
        subtitle: "Zonas estéticas para trazos finos",
        archetype: "fineline",
        angle: 290,
      },
    ],
  },
];

const RESULTS: Record<
  ArchetypeKey,
  {
    fruitName: string;
    subtitle: string;
    description: string;
    artistId: string;
    artistName: string;
    flashId: string;
    flashLabel: string;
    badgeColor: string;
  }
> = {
  anime: {
    fruitName: "Gomu Gomu no Manga",
    subtitle: "Destino: Isla del Cómic & Anime",
    description:
      "Tu Log Pose apunta directo al Capitán Gabriel Zamora. Tu tinta ideal combina paneles dinámicos de anime, One Piece custom y contrastes llenos de vida.",
    artistId: "gabriel-zamora",
    artistName: "Gabriel Zamora",
    flashId: "compass-skull",
    flashLabel: "Brújula Jolly Roger",
    badgeColor: "#A855F7",
  },
  piercing: {
    fruitName: "Hana Hana no Piercing",
    subtitle: "Destino: Isla del Estilo & Joyería",
    description:
      "Tu Log Pose vibra con la energía de Karla Alarcón. Una curaduría de oreja en titanio o un piercing facial con actitud hará brillar tu estilo al instante.",
    artistId: "karla-alarcon",
    artistName: "Karla Alarcón",
    flashId: "animal-moth",
    flashLabel: "Polilla Lunar & Animal Print",
    badgeColor: "#F5B731",
  },
  blackwork: {
    fruitName: "Yami Yami no Blackwork",
    subtitle: "Destino: Mar del Contraste Oscuro",
    description:
      "Lo tuyo es la tinta negra contundente, dotwork hipnótico y grabados náuticos. Mateo Cruz es el espadachín ideal para tu próxima pieza.",
    artistId: "mateo-cruz",
    artistName: "Mateo Cruz",
    flashId: "devil-fruit",
    flashLabel: "Fruta del Diablo · Haki",
    badgeColor: "#38BDF8",
  },
  fineline: {
    fruitName: "Ope Ope no Fineline",
    subtitle: "Destino: Archipiélago Ornamental",
    description:
      "Buscas líneas limpias, delicadas y una composición quirúrgica. Renata Vega trazará tu mapa en la piel con precisión absoluta.",
    artistId: "renata-vega",
    artistName: "Renata Vega",
    flashId: "three-katanas",
    flashLabel: "Santoryu & Sakura Fineline",
    badgeColor: "#EC4899",
  },
};

export function LogPoseQuiz({
  onTryFlashInLab,
  onOpenArtistById,
  onQuizCompleted,
}: LogPoseQuizProps) {
  const [step, setStep] = useState(0);
  const [scores, setScores] = useState<Record<ArchetypeKey, number>>({
    anime: 0,
    piercing: 0,
    blackwork: 0,
    fineline: 0,
  });
  const [needleAngle, setNeedleAngle] = useState(0);

  const isFinished = step >= QUESTIONS.length;

  const winningKey: ArchetypeKey = (
    Object.entries(scores) as [ArchetypeKey, number][]
  ).sort((a, b) => b[1] - a[1])[0][0];

  const winner = RESULTS[winningKey];

  const handleAnswer = (archetype: ArchetypeKey, angle: number) => {
    const nextStep = step + 1;
    setScores((prev) => ({ ...prev, [archetype]: prev[archetype] + 1 }));
    setNeedleAngle((prev) => prev + 360 + angle);
    setStep(nextStep);
    if (nextStep >= QUESTIONS.length) {
      onQuizCompleted?.();
    }
  };

  const resetQuiz = () => {
    setStep(0);
    setScores({ anime: 0, piercing: 0, blackwork: 0, fineline: 0 });
    setNeedleAngle(0);
  };

  return (
    <section
      id="log-pose"
      className="relative py-20 sm:py-24 border-t border-white/8 scroll-mt-24"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="rounded-[32px] glass-deck border-purple-500/30 p-6 sm:p-10 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-purple-600/15 blur-[90px] pointer-events-none" />

          <div className="relative z-10 grid md:grid-cols-12 gap-8 items-center">
            {/* Animated Interactive Log Pose Dial */}
            <div className="md:col-span-4 flex flex-col items-center text-center space-y-4">
              <div className="relative w-44 h-44 rounded-full bg-gradient-to-b from-[#1B1D2E] to-[#0B0C14] border-4 border-amber-400/50 shadow-[0_0_45px_rgba(168,85,247,0.3)] flex items-center justify-center">
                {/* Outer compass ticks */}
                <div className="absolute inset-2 rounded-full border border-dashed border-amber-300/35" />
                <div className="absolute top-2.5 text-[10px] font-mono font-bold text-amber-300">
                  N
                </div>
                <div className="absolute bottom-2.5 text-[10px] font-mono font-bold text-zinc-500">
                  S
                </div>
                <div className="absolute left-3 text-[10px] font-mono font-bold text-zinc-500">
                  W
                </div>
                <div className="absolute right-3 text-[10px] font-mono font-bold text-zinc-500">
                  E
                </div>

                {/* Spinning Log Pose Needle */}
                <motion.div
                  animate={{ rotate: needleAngle }}
                  transition={{ type: "spring", stiffness: 65, damping: 12 }}
                  className="relative w-24 h-24 flex items-center justify-center"
                >
                  <div className="w-1.5 h-24 rounded-full bg-gradient-to-t from-zinc-600 via-purple-400 to-amber-300 shadow-[0_0_16px_rgba(245,183,49,0.8)]" />
                  <div className="absolute w-5 h-5 rounded-full bg-[#0D0E17] border-2 border-amber-300 flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                  </div>
                </motion.div>
              </div>

              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-purple-300">
                  <Compass className="w-3.5 h-3.5" />
                  Log Pose Matcher
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  {isFinished
                    ? "¡Destino magnético fijado!"
                    : `Pregunta ${step + 1} de ${QUESTIONS.length}`}
                </p>
              </div>
            </div>

            {/* Quiz Content Area */}
            <div className="md:col-span-8">
              <AnimatePresence mode="wait">
                {!isFinished ? (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    className="space-y-5"
                  >
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                        ¿Qué Fruta del Diablo define tu tatuaje?
                      </span>
                      <h3 className="mt-1.5 font-[family-name:var(--font-syne)] text-2xl sm:text-3xl font-extrabold text-white">
                        {QUESTIONS[step].question}
                      </h3>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      {QUESTIONS[step].options.map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => handleAnswer(opt.archetype, opt.angle)}
                          className="group text-left p-4 rounded-2xl bg-white/[0.04] hover:bg-purple-600/20 border border-white/10 hover:border-purple-400/50 transition-all cursor-pointer"
                        >
                          <div className="text-sm font-bold text-white group-hover:text-amber-200 transition-colors">
                            {opt.label}
                          </div>
                          <div className="text-xs text-zinc-400 mt-1">{opt.subtitle}</div>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-5"
                  >
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider border"
                      style={{
                        color: winner.badgeColor,
                        borderColor: `${winner.badgeColor}60`,
                        backgroundColor: `${winner.badgeColor}18`,
                      }}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {winner.subtitle}
                    </div>

                    <div>
                      <h3 className="font-[family-name:var(--font-cinzel)] text-3xl sm:text-4xl font-black text-white">
                        {winner.fruitName}
                      </h3>
                      <p className="mt-2.5 text-sm sm:text-base text-zinc-300 leading-relaxed">
                        {winner.description}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-black/40 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-[11px] uppercase tracking-wider text-zinc-400">
                          Match Perfecto en la Tripulación
                        </div>
                        <div className="text-base font-extrabold text-amber-300">
                          {winner.artistName} · Flash: {winner.flashLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={resetQuiz}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 text-xs font-bold text-zinc-300 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Repetir
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => onTryFlashInLab(winner.flashId)}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#9333EA] to-[#7C3AED] hover:from-[#A855F7] hover:to-[#9333EA] text-white text-xs sm:text-sm font-extrabold cursor-pointer"
                      >
                        <Camera className="w-4 h-4" />
                        Probar &quot;{winner.flashLabel}&quot; con IA
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenArtistById(winner.artistId)}
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-200 text-xs sm:text-sm font-bold cursor-pointer"
                      >
                        <UserCheck className="w-4 h-4" />
                        Ver Cartel Wanted de {winner.artistName.split(" ")[0]}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
