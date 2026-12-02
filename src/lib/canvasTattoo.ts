export type InkMode = "healed" | "fresh" | "stencil" | "haki-red";

export interface TattooTransform {
  x: number; // percentage 0 - 100
  y: number; // percentage 0 - 100
  scale: number; // percentage width relative to canvas width
  rotate: number; // degrees
  opacity: number; // 0.25 - 1
  curve: number; // -35 to 35 horizontal perspective squeeze
  flipX: boolean;
}

/**
 * Generates an instant high-res PNG composite of the skin photo + realistically
 * blended tattoo design with Grand Line Tattoo Studio watermark.
 */
export async function exportTattooPreviewPng(params: {
  photoSrc: string;
  tattooSrc: string;
  transform: TattooTransform;
  inkMode: InkMode;
  studioTag?: string;
}): Promise<string> {
  const { photoSrc, tattooSrc, transform, inkMode, studioTag = "GRAND LINE TATTOO STUDIO · @grandline.tattoo" } = params;

  const [photoImg, tattooImg] = await Promise.all([
    loadImage(photoSrc),
    loadImage(tattooSrc),
  ]);

  const maxDim = 1200;
  const ratio = Math.min(maxDim / photoImg.naturalWidth, maxDim / photoImg.naturalHeight, 1);
  const width = Math.round(photoImg.naturalWidth * ratio);
  const height = Math.round(photoImg.naturalHeight * ratio);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  // 1. Draw base skin photo
  ctx.drawImage(photoImg, 0, 0, width, height);

  // 2. Prepare filtered tattoo layer on an offscreen canvas so ink modes render accurately
  const tattooCanvas = document.createElement("canvas");
  const tW = tattooImg.naturalWidth || 600;
  const tH = tattooImg.naturalHeight || 600;
  tattooCanvas.width = tW;
  tattooCanvas.height = tH;
  const tCtx = tattooCanvas.getContext("2d");
  if (tCtx) {
    tCtx.drawImage(tattooImg, 0, 0, tW, tH);
    const imgData = tCtx.getImageData(0, 0, tW, tH);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      // Luminance (0 = black ink, 255 = pure white background)
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      // Push near-white cleanly to 255 so multiply leaves skin 100% untouched
      const cleaned = lum > 228 ? 255 : Math.max(0, Math.min(255, (lum - 18) * 1.12));

      if (inkMode === "stencil") {
        // Thermal transfer purple ink (#5B21B6)
        const inkStrength = 1 - cleaned / 255;
        data[i] = Math.round(255 - inkStrength * (255 - 102));
        data[i + 1] = Math.round(255 - inkStrength * (255 - 38));
        data[i + 2] = Math.round(255 - inkStrength * (255 - 210));
      } else if (inkMode === "haki-red") {
        // Bold crimson anime ink
        const inkStrength = 1 - cleaned / 255;
        data[i] = Math.round(255 - inkStrength * (255 - 185));
        data[i + 1] = Math.round(255 - inkStrength * (255 - 24));
        data[i + 2] = Math.round(255 - inkStrength * (255 - 38));
      } else if (inkMode === "healed") {
        // Slight cool blue-charcoal undertone characteristic of healed black ink under skin
        const inkStrength = 1 - cleaned / 255;
        data[i] = Math.round(255 - inkStrength * (255 - 26));
        data[i + 1] = Math.round(255 - inkStrength * (255 - 32));
        data[i + 2] = Math.round(255 - inkStrength * (255 - 40));
      } else {
        // Fresh crisp black ink
        data[i] = cleaned;
        data[i + 1] = cleaned;
        data[i + 2] = cleaned;
      }
    }
    tCtx.putImageData(imgData, 0, 0);
  }

  // 3. Draw blended tattoo onto skin
  const drawW = (transform.scale / 100) * width;
  const drawH = drawW * (tH / tW);
  const centerX = (transform.x / 100) * width;
  const centerY = (transform.y / 100) * height;
  const curveScaleX = Math.max(0.55, 1 - Math.abs(transform.curve) / 95);

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate((transform.rotate * Math.PI) / 180);
  ctx.scale((transform.flipX ? -1 : 1) * curveScaleX, 1);
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = inkMode === "healed" ? transform.opacity * 0.86 : transform.opacity;
  if (inkMode === "healed" && "filter" in ctx) {
    try {
      ctx.filter = "blur(0.45px)";
    } catch {
      // Fallback safely on browsers without CanvasRenderingContext2D.filter
    }
  }
  ctx.drawImage(tattooCanvas, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  // 4. Subtle Grand Line Studio watermark bar
  const barH = Math.max(36, Math.round(height * 0.055));
  ctx.save();
  ctx.fillStyle = "rgba(8, 8, 13, 0.72)";
  ctx.fillRect(0, height - barH, width, barH);
  ctx.fillStyle = "#F5B731";
  ctx.font = `700 ${Math.max(12, Math.round(barH * 0.38))}px sans-serif`;
  ctx.textBaseline = "middle";
  ctx.fillText(studioTag, 18, height - barH / 2);
  ctx.fillStyle = "#C084FC";
  ctx.textAlign = "right";
  ctx.fillText("AI TATTOO PREVIEW", width - 18, height - barH / 2);
  ctx.restore();

  return canvas.toDataURL("image/png");
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Generates a dynamic procedural One Piece-inspired black-ink tattoo emblem SVG
 * data URL from any custom user text prompt so instant local AI mode can also
 * create personalized geometric/kanji/compass flash pieces on the spot.
 */
export function generateCustomLocalFlashSvg(promptText: string): string {
  const cleanTitle = (promptText.trim().toUpperCase().slice(0, 18) || "GRAND LINE")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <rect width="600" height="600" fill="#FFFFFF"/>
  <g stroke="#0A0A0A" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="300" cy="300" r="178" stroke-width="5"/>
    <circle cx="300" cy="300" r="162" stroke-width="2" stroke-dasharray="6 8"/>
    <circle cx="300" cy="300" r="118" stroke-width="2.5"/>
    <!-- 8-point Grand Line Log Pose Star -->
    <polygon points="300,56 322,265 544,300 322,335 300,544 278,335 56,300 278,265" fill="#0A0A0A"/>
    <polygon points="300,92 313,275 508,300 313,325 300,508 287,325 92,300 287,275" fill="#FFFFFF"/>
    <polygon points="150,150 285,278 450,150 322,285 450,450 315,322 150,450 278,315" stroke-width="3.5" fill="#0A0A0A"/>
    <circle cx="300" cy="300" r="76" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="5"/>
    <!-- Stylized Straw Hat Silhouette inside core -->
    <ellipse cx="300" cy="312" rx="60" ry="14" fill="#0A0A0A"/>
    <path d="M262 308 C264 265, 336 265, 338 308 Z" fill="#FFFFFF" stroke="#0A0A0A" stroke-width="4.5"/>
    <path d="M264 298 Q300 308 336 298" stroke="#0A0A0A" stroke-width="8"/>
    <!-- Haki Lightning Sparks -->
    <polyline points="118,220 156,238 142,256 176,272" stroke-width="4"/>
    <polyline points="482,220 444,238 458,256 424,272" stroke-width="4"/>
    <polyline points="135,382 172,364 162,346 192,332" stroke-width="4"/>
    <polyline points="465,382 428,364 438,346 408,332" stroke-width="4"/>
  </g>
  <text x="300" y="576" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="24" letter-spacing="5" fill="#0A0A0A">${cleanTitle}</text>
</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
