"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Upload,
  Sparkles,
  Download,
  RotateCw,
  FlipHorizontal2,
  SlidersHorizontal,
  Wand2,
  MessageCircle,
  KeyRound,
  RefreshCcw,
  SplitSquareHorizontal,
  Check,
  AlertCircle,
  Loader2,
  Layers,
} from "lucide-react";
import {
  DEMO_CANVASES,
  TATTOO_FLASHES,
  TattooFlash,
  STUDIO_INFO,
  buildWhatsAppLink,
} from "@/data/studio";
import {
  InkMode,
  TattooTransform,
  exportTattooPreviewPng,
  generateCustomLocalFlashSvg,
} from "@/lib/canvasTattoo";

interface AITattooTryOnProps {
  externalFlashId?: string | null;
  externalDemoId?: "forearm" | "shoulder" | null;
  onLabInteracted?: () => void;
}

const PROMPT_PRESETS = [
  "Luffy Gear 5 con nubes y rayos Haki",
  "Zoro Santoryu 3 katanas estilo manga",
  "Brújula Grand Line con olas japonesas",
  "Polilla animal print fineline lunar",
];

const INK_MODES: { id: InkMode; label: string; badge: string }[] = [
  { id: "healed", label: "Tinta Curada", badge: "Realista" },
  { id: "fresh", label: "Blackwork Fresco", badge: "Intenso" },
  { id: "stencil", label: "Transfer Morado", badge: "Stencil" },
  { id: "haki-red", label: "Tinta Haki Roja", badge: "Anime" },
];

export function AITattooTryOn({
  externalFlashId,
  externalDemoId,
  onLabInteracted,
}: AITattooTryOnProps) {
  const [selectedDemoId, setSelectedDemoId] = useState(DEMO_CANVASES[0].id);
  const [photoSrc, setPhotoSrc] = useState<string>(DEMO_CANVASES[0].image);
  const [selectedFlash, setSelectedFlash] = useState<TattooFlash>(TATTOO_FLASHES[0]);
  const [customTattooSrc, setCustomTattooSrc] = useState<string | null>(null);
  const [inkMode, setInkMode] = useState<InkMode>("healed");

  const [transform, setTransform] = useState<TattooTransform>({
    x: DEMO_CANVASES[0].defaultPos.x,
    y: DEMO_CANVASES[0].defaultPos.y,
    scale: DEMO_CANVASES[0].defaultPos.scale,
    rotate: DEMO_CANVASES[0].defaultPos.rotate,
    opacity: 0.88,
    curve: 8,
    flipX: false,
  });

  // Before/After curtain
  const [compareMode, setCompareMode] = useState(false);
  const [splitPercent, setSplitPercent] = useState(50);

  // Live Camera state
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Dragging state
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
  }>({ dragging: false, startClientX: 0, startClientY: 0, originX: 50, originY: 50 });

  // AI Prompt & Gemini integration state
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiStyle, setAiStyle] = useState("Anime Blackwork · One Piece");
  const [aiZone, setAiZone] = useState("antebrazo");
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [showApiConfig, setShowApiConfig] = useState(false);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiRenderedPhoto, setAiRenderedPhoto] = useState<string | null>(null);
  const [aiStatusMsg, setAiStatusMsg] = useState<string | null>(null);

  // Export feedback
  const [isExporting, setIsExporting] = useState(false);

  // Respond when an artist modal selects a flash for this lab
  useEffect(() => {
    if (!externalFlashId) return;
    const found = TATTOO_FLASHES.find((f) => f.id === externalFlashId);
    if (found) {
      setSelectedFlash(found);
      setCustomTattooSrc(null);
      setAiRenderedPhoto(null);
    }
  }, [externalFlashId]);

  // Respond when the Body Haki Map selects a demo canvas
  useEffect(() => {
    if (!externalDemoId) return;
    const demo = DEMO_CANVASES.find((d) => d.id === externalDemoId);
    if (demo) {
      stopCamera();
      setSelectedDemoId(demo.id);
      setPhotoSrc(demo.image);
      setAiRenderedPhoto(null);
      setTransform((prev) => ({
        ...prev,
        x: demo.defaultPos.x,
        y: demo.defaultPos.y,
        scale: demo.defaultPos.scale,
        rotate: demo.defaultPos.rotate,
      }));
    }
  }, [externalDemoId]);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => stopCamera();
  }, []);

  const activeTattooSrc = customTattooSrc || selectedFlash.image;

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const startCamera = async (mode: "user" | "environment" = facingMode) => {
    setCameraError(null);
    stopCamera();
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          "Tu navegador no permite cámara en este contexto. ¡Sube una foto desde tu galería o prueba los modelos demo!"
        );
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setAiRenderedPhoto(null);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 60);
    } catch {
      setCameraError(
        "No pudimos acceder a la cámara (permiso denegado o sin cámara). Puedes subir cualquier foto de tu brazo o probar los modelos demo."
      );
    }
  };

  const captureFromCamera = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    setPhotoSrc(dataUrl);
    setSelectedDemoId("custom");
    setAiRenderedPhoto(null);
    stopCamera();
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoSrc(reader.result);
        setSelectedDemoId("custom");
        setAiRenderedPhoto(null);
        stopCamera();
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCustomTattooUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomTattooSrc(reader.result);
        setAiRenderedPhoto(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const selectDemoCanvas = (demoId: string) => {
    const demo = DEMO_CANVASES.find((d) => d.id === demoId);
    if (!demo) return;
    stopCamera();
    setSelectedDemoId(demo.id);
    setPhotoSrc(demo.image);
    setAiRenderedPhoto(null);
    setTransform((prev) => ({
      ...prev,
      x: demo.defaultPos.x,
      y: demo.defaultPos.y,
      scale: demo.defaultPos.scale,
      rotate: demo.defaultPos.rotate,
    }));
  };

  // Pointer dragging directly on stage (supports both tattoo positioning & live Before/After curtain!)
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (aiRenderedPhoto || cameraOpen || !stageRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);

    if (compareMode) {
      const rect = stageRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.max(5, Math.min(95, Math.round(pct))));
      dragStateRef.current.dragging = true;
      return;
    }

    dragStateRef.current = {
      dragging: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: transform.x,
      originY: transform.y,
    };
    onLabInteracted?.();
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();

    if (compareMode) {
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.max(5, Math.min(95, Math.round(pct))));
      return;
    }

    const dxPct = ((e.clientX - dragStateRef.current.startClientX) / rect.width) * 100;
    const dyPct = ((e.clientY - dragStateRef.current.startClientY) / rect.height) * 100;
    setTransform((prev) => ({
      ...prev,
      x: Math.max(8, Math.min(92, dragStateRef.current.originX + dxPct)),
      y: Math.max(8, Math.min(92, dragStateRef.current.originY + dyPct)),
    }));
  };

  const handleResetPlacement = () => {
    const demo =
      DEMO_CANVASES.find((d) => d.id === selectedDemoId) || DEMO_CANVASES[0];
    setTransform({
      x: demo.defaultPos.x,
      y: demo.defaultPos.y,
      scale: demo.defaultPos.scale,
      rotate: demo.defaultPos.rotate,
      opacity: 0.88,
      curve: 8,
      flipX: false,
    });
  };

  const handleStagePointerUp = () => {
    dragStateRef.current.dragging = false;
  };

  // Convert public path or data URL to base64 for Gemini API call
  const toBase64DataUrl = async (src: string): Promise<string> => {
    if (src.startsWith("data:")) return src;
    const res = await fetch(src);
    const blob = await res.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // Run AI Tattoo Engine (Gemini Vision/Image if API key present, or Smart Local Engine!)
  const handleRunAiMagic = async (action: "composite" | "generate-flash") => {
    setIsGeneratingAi(true);
    setAiStatusMsg(null);
    onLabInteracted?.();
    try {
      const payload: Record<string, unknown> = {
        action,
        prompt: aiPrompt || selectedFlash.name,
        style: aiStyle,
        bodyZone: aiZone,
        clientApiKey: geminiApiKey || undefined,
      };

      if (action === "composite") {
        payload.photoBase64 = await toBase64DataUrl(photoSrc);
        if (!aiPrompt.trim()) {
          payload.tattooBase64 = await toBase64DataUrl(activeTattooSrc);
        }
      }

      const res = await fetch("/api/ai-tattoo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.aiEnhanced && data.imageDataUrl) {
        if (action === "composite") {
          setAiRenderedPhoto(data.imageDataUrl);
          setAiStatusMsg("✨ Renderizado fotorrealista completado con Gemini AI.");
        } else {
          setCustomTattooSrc(data.imageDataUrl);
          setAiRenderedPhoto(null);
          setAiStatusMsg("✨ Nuevo flash generado por Gemini AI y aplicado a tu piel.");
        }
      } else {
        // Smart Instant Local AI Experience so it is immediately fun & rewarding!
        if (action === "generate-flash" && aiPrompt.trim()) {
          const customSvg = generateCustomLocalFlashSvg(aiPrompt);
          setCustomTattooSrc(customSvg);
          setAiRenderedPhoto(null);
          setAiStatusMsg(
            `⚡ Concepto "${aiPrompt}" creado al instante con motor local · Artista sugerido: ${
              data.artDirection?.recommendedArtist || "Gabriel Zamora"
            }. (Conecta tu GEMINI_API_KEY para renderizado IA en la nube.)`
          );
        } else {
          if (data.artDirection?.matchedFlashId && aiPrompt.trim()) {
            const matched = TATTOO_FLASHES.find((f) => f.id === data.artDirection.matchedFlashId);
            if (matched) {
              setSelectedFlash(matched);
              setCustomTattooSrc(null);
            }
          }
          // Calibrate skin realism automatically
          setInkMode("healed");
          setTransform((prev) => ({
            ...prev,
            opacity: 0.86,
            curve: 12,
          }));
          setAiStatusMsg(
            `⚡ Piel calibrada en tiempo real · Artista recomendado: ${
              data.artDirection?.recommendedArtist || "Gabriel Zamora"
            }. ${data.artDirection?.tip || ""}`
          );
        }
      }
    } catch {
      setAiStatusMsg("Motor interactivo local activo. Arrastra el tatuaje directamente sobre la foto.");
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleDownloadPreview = async () => {
    setIsExporting(true);
    try {
      const dataUrl = aiRenderedPhoto
        ? aiRenderedPhoto
        : await exportTattooPreviewPng({
            photoSrc,
            tattooSrc: activeTattooSrc,
            transform,
            inkMode,
          });
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = `grand-line-tattoo-preview-${Date.now()}.png`;
      a.click();
    } catch (err) {
      console.error("Export failed", err);
    } finally {
      setIsExporting(false);
    }
  };

  // Visual CSS filter per Ink Mode for instantaneous 60fps preview
  const getInkCssFilter = () => {
    switch (inkMode) {
      case "stencil":
        // Shifts black ink toward hectograph transfer violet while keeping pure white transparent in multiply
        return "contrast(1.35) sepia(1) hue-rotate(228deg) saturate(4.2) brightness(0.95)";
      case "haki-red":
        return "contrast(1.35) sepia(1) hue-rotate(312deg) saturate(5) brightness(0.92)";
      case "fresh":
        return "contrast(1.35) brightness(0.96)";
      case "healed":
      default:
        return "contrast(1.18) brightness(0.98) blur(0.35px)";
    }
  };

  return (
    <section
      id="probador-ia"
      className="relative py-20 sm:py-28 border-t border-white/8 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Title */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-400/35 text-purple-200 text-xs font-bold tracking-widest uppercase">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Espejo del Nuevo Mundo · AI Tattoo Lab
            </div>
            <h2 className="font-[family-name:var(--font-syne)] text-3xl sm:text-5xl font-extrabold text-white leading-tight">
              Prueba cómo te quedaría{" "}
              <span className="bg-gradient-to-r from-[#C084FC] via-[#A855F7] to-[#F5B731] bg-clip-text text-transparent">
                antes de la aguja
              </span>
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base">
              Tómate una foto con tu cámara, sube una foto de tu brazo o usa nuestros modelos demo.
              Arrastra el diseño sobre tu piel, cambia entre{" "}
              <strong className="text-purple-300">Tinta Curada</strong> o{" "}
              <strong className="text-purple-300">Transfer Morado</strong>, o genera un diseño con IA.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowApiConfig((v) => !v)}
            className="self-start lg:self-end inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/6 hover:bg-white/12 border border-white/12 text-xs font-bold text-zinc-200 transition-colors cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-300" />
            {geminiApiKey ? "Gemini AI Conectado ✓" : "Conectar Gemini API (Opcional)"}
          </button>
        </div>

        {/* Optional Gemini API Key Config Panel */}
        {showApiConfig && (
          <div className="mb-8 rounded-2xl glass-deck border-purple-400/30 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="flex-1">
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-purple-400" />
                Modo Fotorrealista en la Nube con Google Gemini
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                La app ya funciona 100% sin clave con nuestro motor de piel local. Si pegas tu{" "}
                <code className="text-purple-300">GEMINI_API_KEY</code> (o la configuras en{" "}
                <code className="text-amber-300">.env.local</code>), podrás generar flashes nuevos y
                fusionar tatuajes por IA directamente sobre tu foto.
              </p>
            </div>
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="AIzaSy... (solo se usa en esta sesión)"
              className="w-full sm:w-80 px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs font-mono text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-400"
            />
          </div>
        )}

        {/* Main Interactive Workbench */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* LEFT STAGE: Interactive Photo + Live Tattoo Skin Canvas */}
          <div className="lg:col-span-7 space-y-4">
            {/* Photo Source Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => (cameraOpen ? stopCamera() : startCamera())}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  cameraOpen
                    ? "bg-red-500 text-white"
                    : "bg-gradient-to-r from-[#9333EA] to-[#7C3AED] text-white shadow-lg shadow-purple-900/40"
                }`}
              >
                <Camera className="w-4 h-4" />
                {cameraOpen ? "Cerrar Cámara" : "Usar Cámara"}
              </button>

              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/15 border border-white/12 text-xs font-bold text-zinc-100 cursor-pointer transition-colors">
                <Upload className="w-4 h-4 text-amber-300" />
                Subir mi Foto
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>

              <div className="h-5 w-px bg-white/12 hidden sm:block" />

              {DEMO_CANVASES.map((demo) => (
                <button
                  key={demo.id}
                  type="button"
                  onClick={() => selectDemoCanvas(demo.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                    selectedDemoId === demo.id && !cameraOpen
                      ? "bg-amber-400/20 border-amber-400/45 text-amber-200"
                      : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                  }`}
                >
                  {demo.label}
                </button>
              ))}
            </div>

            {cameraError && (
              <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/12 border border-amber-400/30 text-xs text-amber-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{cameraError}</span>
              </div>
            )}

            {/* Interactive Canvas Stage */}
            <div
              ref={stageRef}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              className="relative aspect-[4/4.6] sm:aspect-[4/4.1] w-full rounded-3xl overflow-hidden border border-purple-500/30 bg-[#0D0E17] shadow-[0_28px_80px_rgba(0,0,0,0.75)] select-none touch-none"
            >
              {cameraOpen ? (
                <div className="relative w-full h-full bg-black">
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  {/* Live overlay ghost guide while framing camera */}
                  <img
                    src={activeTattooSrc}
                    alt=""
                    className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1/3 opacity-45 mix-blend-multiply"
                  />
                  <div className="absolute bottom-5 inset-x-0 flex items-center justify-center gap-3 px-4">
                    <button
                      type="button"
                      onClick={() => {
                        const next = facingMode === "user" ? "environment" : "user";
                        setFacingMode(next);
                        startCamera(next);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-black/70 backdrop-blur-md border border-white/20 text-white text-xs font-bold cursor-pointer"
                    >
                      <RefreshCcw className="w-4 h-4 inline mr-1.5" />
                      Voltear Cámara
                    </button>
                    <button
                      type="button"
                      onClick={captureFromCamera}
                      className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#9333EA] to-[#F5B731] text-white font-extrabold text-sm shadow-2xl cursor-pointer"
                    >
                      Capturar Foto
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Base Skin Photo (or Full Gemini Rendered Photo) */}
                  <img
                    src={aiRenderedPhoto || photoSrc}
                    alt="Lienzo de piel para probador de tatuajes"
                    draggable={false}
                    className="w-full h-full object-cover pointer-events-none"
                  />

                  {/* Live Blended Tattoo Layer */}
                  {!aiRenderedPhoto && (
                    <div
                      className="absolute inset-0 pointer-events-none overflow-hidden"
                      style={
                        compareMode
                          ? { clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }
                          : undefined
                      }
                    >
                      <div
                        style={{
                          left: `${transform.x}%`,
                          top: `${transform.y}%`,
                          width: `${transform.scale}%`,
                          transform: `translate(-50%, -50%) perspective(700px) rotateY(${transform.curve}deg) rotate(${transform.rotate}deg) scaleX(${
                            transform.flipX ? -1 : 1
                          })`,
                          opacity: inkMode === "healed" ? transform.opacity * 0.88 : transform.opacity,
                        }}
                        className="absolute cursor-grab active:cursor-grabbing"
                      >
                        <img
                          src={activeTattooSrc}
                          alt={selectedFlash.name}
                          draggable={false}
                          style={{
                            mixBlendMode: "multiply",
                            filter: getInkCssFilter(),
                          }}
                          className="w-full h-auto block"
                        />
                      </div>
                    </div>
                  )}

                  {/* Before / After Divider Line */}
                  {compareMode && !aiRenderedPhoto && (
                    <div
                      style={{ left: `${splitPercent}%` }}
                      className="absolute inset-y-0 w-0.5 bg-amber-300 shadow-[0_0_12px_rgba(245,183,49,0.9)] pointer-events-none"
                    >
                      <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 px-2 py-1 rounded-full bg-amber-400 text-black text-[10px] font-black shadow-lg whitespace-nowrap">
                        CON ◀ ▶ SIN
                      </div>
                    </div>
                  )}

                  {/* Top HUD Pill */}
                  <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between gap-2 pointer-events-none">
                    <span className="px-3 py-1.5 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 text-[11px] font-bold text-zinc-200">
                      {aiRenderedPhoto
                        ? "✨ Render Gemini AI"
                        : compareMode
                        ? "↔ Desliza sobre la foto para comparar Antes / Después"
                        : "✋ Arrastra el tatuaje directamente sobre tu piel"}
                    </span>
                    {aiRenderedPhoto ? (
                      <button
                        type="button"
                        onClick={() => setAiRenderedPhoto(null)}
                        className="pointer-events-auto px-3 py-1.5 rounded-xl bg-purple-600 text-white text-[11px] font-bold cursor-pointer"
                      >
                        Volver al editor vivo
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleResetPlacement();
                        }}
                        className="pointer-events-auto px-2.5 py-1.5 rounded-xl bg-black/70 hover:bg-black/90 backdrop-blur-md border border-white/15 text-[11px] font-bold text-zinc-300 hover:text-white cursor-pointer"
                        title="Centrar tatuaje"
                      >
                        Centrar
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Bottom Stage Quick Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl glass-deck p-3.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCompareMode((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    compareMode
                      ? "bg-amber-400 text-black border-amber-300"
                      : "bg-white/6 text-zinc-200 border-white/10 hover:bg-white/12"
                  }`}
                >
                  <SplitSquareHorizontal className="w-4 h-4" />
                  Antes / Después
                </button>
                {compareMode && (
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={splitPercent}
                    onChange={(e) => setSplitPercent(Number(e.target.value))}
                    className="w-28 sm:w-36 cursor-pointer"
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadPreview}
                  disabled={isExporting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {isExporting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4 text-purple-300" />
                  )}
                  Descargar Preview
                </button>

                <a
                  href={buildWhatsAppLink(
                    `¡Hola Grand Line Tattoo Studio! Acabo de probarme el diseño "${
                      aiPrompt || selectedFlash.name
                    }" en el Probador IA (zona: ${aiZone}) y quiero cotizarlo.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-[#052116] text-xs font-extrabold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  Cotizar por WhatsApp ({STUDIO_INFO.whatsappDisplay})
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR: Flash Gallery, AI Generator & Realistic Skin Controls */}
          <div className="lg:col-span-5 space-y-5">
            {/* 1. AI Prompt Engine Card */}
            <div className="rounded-3xl glass-deck border-purple-500/30 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-syne)] font-bold text-base text-white flex items-center gap-2">
                  <Wand2 className="w-4 h-4 text-purple-400" />
                  Generador & Ajuste con IA
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-500/20 text-purple-200">
                  Gemini Ready
                </span>
              </div>

              <div className="space-y-2.5">
                <textarea
                  rows={2}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="Describe tu idea: Ej. 'Sombrero de paja con olas japonesas y rayos Haki en blackwork'..."
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-black/45 border border-white/12 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-purple-400 resize-none"
                />

                {/* 1-Tap Idea Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {PROMPT_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAiPrompt(preset);
                        onLabInteracted?.();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/6 hover:bg-purple-500/20 border border-white/10 hover:border-purple-400/35 text-[10.5px] font-semibold text-zinc-300 hover:text-white transition-colors cursor-pointer"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={aiStyle}
                    onChange={(e) => setAiStyle(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-black/50 border border-white/12 text-xs font-semibold text-zinc-200 focus:outline-none focus:border-purple-400"
                  >
                    <option>Anime Blackwork · One Piece</option>
                    <option>Manga Panel Fineline</option>
                    <option>Neo-Japonés con Olas</option>
                    <option>Dotwork & Grabado Náutico</option>
                    <option>Fineline Minimalista</option>
                  </select>

                  <select
                    value={aiZone}
                    onChange={(e) => setAiZone(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-black/50 border border-white/12 text-xs font-semibold text-zinc-200 focus:outline-none focus:border-purple-400"
                  >
                    <option value="antebrazo">Zona: Antebrazo</option>
                    <option value="hombro">Zona: Hombro / Brazo</option>
                    <option value="espalda">Zona: Espalda</option>
                    <option value="muñeca">Zona: Muñeca</option>
                    <option value="pierna">Zona: Pierna / Gemelo</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    disabled={isGeneratingAi}
                    onClick={() => handleRunAiMagic("composite")}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#7C3AED] hover:from-[#A855F7] hover:to-[#9333EA] text-white text-xs font-extrabold transition-all cursor-pointer disabled:opacity-60"
                  >
                    {isGeneratingAi ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    )}
                    Fusionar en Piel IA
                  </button>

                  <button
                    type="button"
                    disabled={isGeneratingAi}
                    onClick={() => handleRunAiMagic("generate-flash")}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-amber-200 text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    Crear Flash Nuevo
                  </button>
                </div>
              </div>

              {aiStatusMsg && (
                <div className="rounded-xl bg-purple-500/12 border border-purple-400/25 p-3 text-xs text-purple-100 leading-relaxed">
                  {aiStatusMsg}
                </div>
              )}
            </div>

            {/* 2. Curated Grand Line Flash Selector */}
            <div className="rounded-3xl glass-deck p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-syne)] font-bold text-sm text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-400" />
                  Catálogo Flash Grand Line
                </h3>
                <label className="text-[11px] font-bold text-purple-300 hover:text-purple-200 cursor-pointer underline underline-offset-2">
                  + Subir tu diseño
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCustomTattooUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {TATTOO_FLASHES.map((flash) => {
                  const active = !customTattooSrc && selectedFlash.id === flash.id;
                  return (
                    <button
                      key={flash.id}
                      type="button"
                      onClick={() => {
                        setSelectedFlash(flash);
                        setCustomTattooSrc(null);
                        setAiRenderedPhoto(null);
                        onLabInteracted?.();
                      }}
                      title={flash.name}
                      className={`relative aspect-square rounded-2xl overflow-hidden bg-white p-1.5 border-2 transition-all cursor-pointer ${
                        active
                          ? "border-[#A855F7] scale-105 shadow-[0_0_20px_rgba(168,85,247,0.5)]"
                          : "border-transparent opacity-80 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={flash.image}
                        alt={flash.name}
                        className="w-full h-full object-contain"
                      />
                      {active && (
                        <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#9333EA] text-white flex items-center justify-center">
                          <Check className="w-2.5 h-2.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs pt-1 border-t border-white/8">
                <div>
                  <span className="font-bold text-white">
                    {customTattooSrc ? "Diseño Personalizado / IA" : selectedFlash.name}
                  </span>
                  <span className="text-zinc-400 ml-2">
                    {customTattooSrc ? "Listo para cotizar" : selectedFlash.estimatedPriceMxn}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-amber-300 font-bold">
                  {selectedFlash.difficulty}
                </span>
              </div>
            </div>

            {/* 3. Realistic Skin Blend & Transform Sliders */}
            <div className="rounded-3xl glass-deck p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-[family-name:var(--font-syne)] font-bold text-sm text-white flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-purple-400" />
                  Ajuste Anatómico & Acabado de Tinta
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setTransform((prev) => ({ ...prev, flipX: !prev.flipX }))
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/8 hover:bg-white/15 text-[11px] font-bold text-zinc-200 cursor-pointer"
                >
                  <FlipHorizontal2 className="w-3.5 h-3.5" />
                  Espejo
                </button>
              </div>

              {/* Ink Finish Mode Pills */}
              <div className="grid grid-cols-2 gap-2">
                {INK_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setInkMode(m.id)}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      inkMode === m.id
                        ? "bg-purple-600/25 border-purple-400 text-white"
                        : "bg-white/5 border-white/10 text-zinc-400 hover:text-white"
                    }`}
                  >
                    <span>{m.label}</span>
                    <span className="text-[10px] opacity-75">{m.badge}</span>
                  </button>
                ))}
              </div>

              {/* Transform Sliders */}
              <div className="space-y-3 pt-1">
                <div>
                  <div className="flex justify-between text-xs text-zinc-300 mb-1">
                    <span>Tamaño en Piel</span>
                    <span className="font-mono text-purple-300">{Math.round(transform.scale)}%</span>
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={75}
                    value={transform.scale}
                    onChange={(e) =>
                      setTransform((p) => ({ ...p, scale: Number(e.target.value) }))
                    }
                    className="w-full cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs text-zinc-300 mb-1">
                    <span className="flex items-center gap-1">
                      <RotateCw className="w-3 h-3" /> Rotación
                    </span>
                    <span className="font-mono text-purple-300">{transform.rotate}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={transform.rotate}
                    onChange={(e) =>
                      setTransform((p) => ({ ...p, rotate: Number(e.target.value) }))
                    }
                    className="w-full cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-xs text-zinc-300 mb-1">
                      <span>Curvatura 3D</span>
                      <span className="font-mono text-amber-300">{transform.curve}°</span>
                    </div>
                    <input
                      type="range"
                      min={-38}
                      max={38}
                      value={transform.curve}
                      onChange={(e) =>
                        setTransform((p) => ({ ...p, curve: Number(e.target.value) }))
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-zinc-300 mb-1">
                      <span>Opacidad Tinta</span>
                      <span className="font-mono text-amber-300">
                        {Math.round(transform.opacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={30}
                      max={100}
                      value={Math.round(transform.opacity * 100)}
                      onChange={(e) =>
                        setTransform((p) => ({
                          ...p,
                          opacity: Number(e.target.value) / 100,
                        }))
                      }
                      className="w-full cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
