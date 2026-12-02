"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Download,
  Instagram,
  Sparkles,
  Upload,
  Wand2,
  Loader2,
  Shuffle,
} from "lucide-react";
import { AnimatedCounter } from "./AnimatedCounter";
import { STUDIO_INFO, calculateBounty, getBountyRank } from "@/data/studio";

const CRIME_PRESETS = [
  "PROMETIÓ QUE SOLO ERA UN TATUAJE Y YA LLEVA MEDIA MANGA. ALTAMENTE PELIGROSO.",
  "BUSCADO POR SER FANÁTICO EXTREMO DE ONE PIECE Y AGUANTAR 5 HORAS DE BLACKWORK.",
  "ADICTO AL ANIMAL PRINT Y A LAS PERFORACIONES DE GRAND LINE TATTOO STUDIO.",
  "CAPITÁN REBELDE CON DEMASIADA TINTA Y CERO ARREPENTIMIENTO EN EL NUEVO MUNDO.",
];

interface WantedCreatorSectionProps {
  onWantedInteracted?: () => void;
}

export function WantedCreatorSection({
  onWantedInteracted,
}: WantedCreatorSectionProps) {
  const [pirateName, setPirateName] = useState("MONKEY D. TÚ");
  const [followers, setFollowers] = useState(1450);
  const [statusTag, setStatusTag] = useState<"DEAD OR ALIVE" | "ONLY ALIVE">("DEAD OR ALIVE");
  const [crimeText, setCrimeText] = useState(CRIME_PRESETS[0]);
  const [photoSrc, setPhotoSrc] = useState<string>("/crew/gabriel-portrait.jpg");
  const [isCustomPhoto, setIsCustomPhoto] = useState(false);
  const [sepiaStrength, setSepiaStrength] = useState(95);
  const [isDownloading, setIsDownloading] = useState(false);

  // Quick selfie webcam
  const [cameraActive, setCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const bounty = calculateBounty(followers, STUDIO_INFO.bountyMultiplierDefault);
  const rank = getBountyRank(bounty);

  const stopCam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCam();
  }, []);

  const startSelfieCam = async () => {
    stopCam();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 900 }, height: { ideal: 900 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      alert("No pudimos abrir tu cámara. ¡Sube una selfie desde tu galería!");
    }
  };

  const snapSelfie = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth) return;
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.translate(c.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(v, 0, 0);
    setPhotoSrc(c.toDataURL("image/jpeg", 0.92));
    setIsCustomPhoto(true);
    onWantedInteracted?.();
    stopCam();
  };

  const handleUploadSelfie = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoSrc(reader.result);
        setIsCustomPhoto(true);
        onWantedInteracted?.();
        stopCam();
      }
    };
    reader.readAsDataURL(file);
  };

  const cycleCrime = () => {
    const idx = CRIME_PRESETS.indexOf(crimeText);
    setCrimeText(CRIME_PRESETS[(idx + 1) % CRIME_PRESETS.length]);
  };

  const handleDownloadPoster = async () => {
    setIsDownloading(true);
    try {
      const W = 720;
      const H = 1024;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // 1. Weathered parchment gradient
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, "#F1E2BE");
      bgGrad.addColorStop(0.5, "#E2CC9C");
      bgGrad.addColorStop(1, "#CFAF75");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Aged border vignette
      ctx.strokeStyle = "rgba(82, 50, 22, 0.35)";
      ctx.lineWidth = 26;
      ctx.strokeRect(13, 13, W - 26, H - 26);

      // 2. WANTED Title
      ctx.fillStyle = "#2B1A10";
      ctx.textAlign = "center";
      ctx.font = "900 116px Georgia, serif";
      ctx.fillText("WANTED", W / 2, 152);

      // 3. Portrait frame + sepia photo
      const px = 66;
      const py = 188;
      const pw = W - 132;
      const ph = 438;

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const i = new Image();
        if (!photoSrc.startsWith("data:")) {
          i.crossOrigin = "anonymous";
        }
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = photoSrc;
      });

      ctx.save();
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.clip();

      // Cover crop
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = pw / ph;
      let sx = 0,
        sy = 0,
        sw = img.naturalWidth,
        sh = img.naturalHeight;
      if (imgRatio > boxRatio) {
        sw = img.naturalHeight * boxRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / boxRatio;
        sy = Math.max(0, (img.naturalHeight - sh) * 0.25);
      }
      ctx.drawImage(img, sx, sy, sw, sh, px, py, pw, ph);

      // Pixel-accurate sepia vintage tone (100% compatible with iOS Safari & Chrome!)
      if (sepiaStrength > 0) {
        const amount = sepiaStrength / 100;
        const imgData = ctx.getImageData(px, py, pw, ph);
        const d = imgData.data;
        for (let idx = 0; idx < d.length; idx += 4) {
          const r = d[idx];
          const g = d[idx + 1];
          const b = d[idx + 2];
          const sr = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
          const sg = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
          const sb = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
          d[idx] = Math.round(r * (1 - amount) + sr * amount);
          d[idx + 1] = Math.round(g * (1 - amount) + sg * amount);
          d[idx + 2] = Math.round(b * (1 - amount) + sb * amount);
        }
        ctx.putImageData(imgData, px, py);
      }
      ctx.restore();

      ctx.strokeStyle = "#2B1A10";
      ctx.lineWidth = 6;
      ctx.strokeRect(px, py, pw, ph);

      // 4. DEAD OR ALIVE
      ctx.fillStyle = "#2B1A10";
      ctx.font = "800 40px Georgia, serif";
      ctx.fillText(statusTag, W / 2, 686);

      // 5. Pirate Name
      const cleanName = (pirateName.trim() || "PIRATA GRAND LINE").toUpperCase();
      ctx.font = `900 ${cleanName.length > 15 ? 48 : 64}px Georgia, serif`;
      ctx.fillText(cleanName, W / 2, 768);

      // 6. Berry Bounty
      ctx.font = "900 54px 'Courier New', monospace";
      ctx.fillText(`฿ ${bounty.toLocaleString("en-US")}-`, W / 2, 848);

      // 7. Crime description (wrapped)
      ctx.textAlign = "left";
      ctx.font = "700 18px Georgia, serif";
      const words = crimeText.toUpperCase().split(" ");
      let line = "";
      let y = 905;
      const maxWidth = 420;
      for (const word of words) {
        const test = line ? `${line} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth) {
          ctx.fillText(line, 66, y);
          line = word;
          y += 24;
        } else {
          line = test;
        }
      }
      if (line) ctx.fillText(line, 66, y);

      // 8. MARINE & Studio Footer
      ctx.textAlign = "right";
      ctx.font = "900 44px Georgia, serif";
      ctx.fillText("MARINE", W - 66, 945);

      ctx.textAlign = "center";
      ctx.font = "700 16px sans-serif";
      ctx.fillStyle = "#5B3820";
      ctx.fillText(
        `GRAND LINE TATTOO STUDIO · ${STUDIO_INFO.instagramHandle}`,
        W / 2,
        998
      );

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `wanted-${cleanName.toLowerCase().replace(/\s+/g, "-")}.png`;
      a.click();
      onWantedInteracted?.();
    } catch (err) {
      console.error("Failed generating wanted poster:", err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <section
      id="crea-tu-wanted"
      className="relative py-20 sm:py-28 border-t border-white/8 overflow-hidden scroll-mt-24"
    >
      <div className="absolute right-0 top-20 w-[440px] h-[440px] rounded-full bg-amber-500/10 blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Form Controls */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/12 border border-amber-400/30 text-amber-300 text-xs font-bold tracking-widest uppercase">
                <Wand2 className="w-3.5 h-3.5" />
                Experiencia Viral para Stories
              </div>
              <h2 className="font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold text-white leading-tight">
                Crea tu propio cartel{" "}
                <span className="text-[#F5B731]">WANTED</span>
              </h2>
              <p className="text-zinc-400 text-sm sm:text-base">
                Sube una selfie o tómate una foto al instante, ingresa tus seguidores de Instagram
                para calcular tu recompensa oficial en Berries y descarga tu cartel listo para
                etiquetar a{" "}
                <span className="text-purple-300 font-semibold">{STUDIO_INFO.instagramHandle}</span>.
              </p>
            </div>

            <div className="rounded-3xl glass-deck p-5 sm:p-6 space-y-4">
              {/* Selfie Source Buttons */}
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => (cameraActive ? stopCam() : startSelfieCam())}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#7C3AED] text-white text-xs font-bold cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  {cameraActive ? "Cancelar Cámara" : "Tomar Selfie"}
                </button>
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-white text-xs font-bold cursor-pointer">
                  <Upload className="w-4 h-4 text-amber-300" />
                  Subir tu Foto
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadSelfie}
                    className="hidden"
                  />
                </label>
              </div>

              {cameraActive && (
                <div className="relative rounded-2xl overflow-hidden border border-purple-400/40 bg-black aspect-video">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                  <button
                    type="button"
                    onClick={snapSelfie}
                    className="absolute bottom-3 left-1/2 -translate-x-1/2 px-5 py-2 rounded-xl bg-amber-400 text-black font-extrabold text-xs shadow-xl cursor-pointer"
                  >
                    ¡Capturar Selfie!
                  </button>
                </div>
              )}

              {/* Pirate Name & Status */}
              <div className="grid sm:grid-cols-12 gap-3">
                <div className="sm:col-span-7">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Tu Nombre Pirata
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={pirateName}
                    onChange={(e) => setPirateName(e.target.value)}
                    placeholder="Ej. ALEX D. INK"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm font-bold uppercase text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Estado Marina
                  </label>
                  <select
                    value={statusTag}
                    onChange={(e) =>
                      setStatusTag(e.target.value as "DEAD OR ALIVE" | "ONLY ALIVE")
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/15 text-sm font-bold text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="DEAD OR ALIVE">DEAD OR ALIVE</option>
                    <option value="ONLY ALIVE">ONLY ALIVE</option>
                  </select>
                </div>
              </div>

              {/* Instagram Followers -> Live Bounty Slider */}
              <div className="rounded-2xl bg-black/35 border border-amber-400/20 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-zinc-300 flex items-center gap-1.5">
                    <Instagram className="w-3.5 h-3.5 text-pink-400" />
                    Tus Seguidores en Instagram
                  </span>
                  <span className="font-mono font-extrabold text-amber-300">
                    {followers.toLocaleString("en-US")} seg → ฿ {bounty.toLocaleString("en-US")}-
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={10000}
                  step={50}
                  value={followers}
                  onChange={(e) => setFollowers(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span>Rango asignado:</span>
                  <span className="font-bold" style={{ color: rank.color }}>
                    {rank.title}
                  </span>
                </div>
              </div>

              {/* Crime Flavor Text */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Delito de Tinta (Descripción)
                  </label>
                  <button
                    type="button"
                    onClick={cycleCrime}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-300 hover:text-purple-200 cursor-pointer"
                  >
                    <Shuffle className="w-3 h-3" />
                    Cambiar frase
                  </button>
                </div>
                <textarea
                  rows={2}
                  maxLength={125}
                  value={crimeText}
                  onChange={(e) => setCrimeText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs uppercase text-zinc-200 focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              {/* Vintage Filter Slider */}
              <div>
                <div className="flex justify-between text-xs text-zinc-400 mb-1">
                  <span>Filtro Vintage Sepia</span>
                  <span className="font-mono text-amber-300">{sepiaStrength}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={sepiaStrength}
                  onChange={(e) => setSepiaStrength(Number(e.target.value))}
                  className="w-full cursor-pointer"
                />
              </div>

              {/* Download CTA */}
              <button
                type="button"
                onClick={handleDownloadPoster}
                disabled={isDownloading}
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-400 text-[#1D1207] font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(245,183,49,0.35)] transition-all cursor-pointer"
              >
                {isDownloading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                Descargar mi Cartel WANTED (PNG Alta Calidad)
              </button>
            </div>
          </div>

          {/* Right Live Poster Preview */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[400px] relative">
              <div className="absolute -inset-4 bg-gradient-to-tr from-purple-600/25 via-transparent to-amber-400/25 blur-2xl rounded-3xl pointer-events-none" />
              <div className="relative wanted-parchment rounded-2xl p-5 sm:p-6 border-2 border-[#7A5429]/75 shadow-2xl">
                <div className="relative z-10 text-center">
                  <div className="wanted-ink font-[family-name:var(--font-cinzel)] font-black text-[clamp(2.3rem,8vw,3.35rem)] leading-none tracking-[0.14em] scale-y-110 whitespace-nowrap">
                    WANTED
                  </div>
                </div>

                {/* Live Filtered Photo */}
                <div className="relative z-10 mt-3 aspect-[4/3.1] w-full overflow-hidden border-[3.5px] border-[#2B1A10] bg-[#1E140D]">
                  <img
                    src={photoSrc}
                    alt="Tu foto Wanted"
                    style={{
                      filter: `sepia(${sepiaStrength}%) contrast(114%)`,
                    }}
                    className="w-full h-full object-cover object-top"
                  />
                  {!isCustomPhoto && (
                    <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/75 text-[10px] font-bold text-amber-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Sube tu foto o toma selfie
                    </div>
                  )}
                </div>

                <div className="relative z-10 mt-3 flex items-center justify-center gap-2.5">
                  <span className="text-[#4B2E1B] text-xl font-serif leading-none">❧</span>
                  <span className="wanted-ink font-[family-name:var(--font-cinzel)] font-extrabold text-base tracking-[0.26em]">
                    {statusTag}
                  </span>
                  <span className="text-[#4B2E1B] text-xl font-serif leading-none scale-x-[-1]">
                    ❧
                  </span>
                </div>

                <div className="relative z-10 text-center mt-1 wanted-ink font-[family-name:var(--font-cinzel)] font-black text-2xl sm:text-3xl tracking-wide truncate">
                  {pirateName.trim() || "PIRATA GRAND LINE"}
                </div>

                <div className="relative z-10 mt-2 flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-[#2B1A10]/[0.08] overflow-hidden">
                  <span className="wanted-ink font-[family-name:var(--font-cinzel)] font-black text-xl sm:text-2xl shrink-0">
                    ฿
                  </span>
                  <AnimatedCounter
                    value={bounty}
                    suffix="-"
                    className="wanted-ink font-[family-name:var(--font-mono)] font-extrabold text-lg sm:text-2xl tracking-wide tabular-nums whitespace-nowrap"
                  />
                </div>

                <div className="relative z-10 mt-3 pt-2.5 border-t border-[#2B1A10]/20 flex items-end justify-between gap-3">
                  <p className="text-[10px] leading-[1.35] font-bold uppercase text-[#3A2315] flex-1">
                    {crimeText}
                  </p>
                  <div className="font-[family-name:var(--font-cinzel)] font-black text-base tracking-[0.12em] text-[#2B1A10] shrink-0">
                    MARINE
                  </div>
                </div>

                <div className="relative z-10 mt-3 text-center text-[10px] font-extrabold tracking-[0.2em] uppercase text-[#5C3A21]">
                  GRAND LINE TATTOO STUDIO · {STUDIO_INFO.instagramHandle}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
