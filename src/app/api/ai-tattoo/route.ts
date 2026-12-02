import { NextRequest, NextResponse } from "next/server";

/**
 * AI Tattoo Try-On & Custom Design API
 *
 * Mode 1 ("composite"): If GEMINI_API_KEY is available (either in .env.local or provided
 * by the user in the AI Lab settings modal), sends the user's photo + selected tattoo design
 * or custom prompt to Google Gemini Image Editing API for photorealistic tattoo integration
 * following skin contours, muscle lighting, and natural ink blending.
 *
 * Mode 2 ("generate-flash"): Generates a fresh black-ink tattoo flash concept from a text
 * prompt using Gemini Image Generation when an API key is configured, or falls back to
 * an intelligent client-side SVG/Canvas procedural tattoo design + style recommendation.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      action = "composite",
      prompt = "",
      style = "Anime Blackwork",
      bodyZone = "antebrazo",
      photoBase64,
      tattooBase64,
      clientApiKey,
    } = body as {
      action?: "composite" | "generate-flash";
      prompt?: string;
      style?: string;
      bodyZone?: string;
      photoBase64?: string;
      tattooBase64?: string;
      clientApiKey?: string;
    };

    const apiKey = (clientApiKey && clientApiKey.trim()) || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({
        mode: "local_engine",
        aiEnhanced: false,
        message:
          "Motor local de piel activado (añade tu GEMINI_API_KEY en Ajustes IA o .env.local para renderizado fotorrealista con Gemini).",
        artDirection: buildLocalArtDirection(prompt, style, bodyZone),
      });
    }

    // Call Google Gemini 2.5 Flash Image model for true photorealistic tattoo try-on or flash generation
    const model = "gemini-2.5-flash-image";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const parts: Array<Record<string, unknown>> = [];

    if (action === "composite" && photoBase64) {
      const cleanPhoto = stripDataUrlPrefix(photoBase64);
      parts.push({
        inlineData: {
          mimeType: cleanPhoto.mimeType,
          data: cleanPhoto.data,
        },
      });

      if (tattooBase64) {
        const cleanTattoo = stripDataUrlPrefix(tattooBase64);
        parts.push({
          inlineData: {
            mimeType: cleanTattoo.mimeType,
            data: cleanTattoo.data,
          },
        });
        parts.push({
          text: `Apply the tattoo illustration from the second image realistically onto the skin (${bodyZone}) shown in the first photo. Follow the exact anatomical curvature, skin pores, shadows, highlights, and natural ink absorption under the skin surface. Style: ${style}. ${prompt ? `Additional detail: ${prompt}.` : ""} Keep the person, pose, clothing, and background completely unchanged. Return only the photorealistic edited photograph.`,
        });
      } else {
        parts.push({
          text: `Place a hyper-realistic, professionally inked tattoo on the person's ${bodyZone} in this photo. Tattoo design: ${prompt || "One Piece inspired nautical compass with Japanese waves"}. Tattoo style: ${style}. Follow skin curvature, lighting, and natural ink texture. Keep everything else in the photo identical.`,
        });
      }
    } else {
      // Generate standalone clean blackwork flash on white background
      parts.push({
        text: `Create a crisp, professional tattoo flash illustration on a PURE SOLID WHITE (#FFFFFF) background with generous clean white margin and zero text or frame. Subject: ${prompt || "One Piece compass rose with straw hat skull and Japanese waves"}. Style: ${style}, clean black ink linework and dotwork suitable for skin stencil overlay.`,
      });
    }

    const geminiRes = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          responseModalities: ["IMAGE", "TEXT"],
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return NextResponse.json(
        {
          mode: "local_engine",
          aiEnhanced: false,
          error: `Gemini API respondió (${geminiRes.status}). Usando motor local interactivo.`,
          details: errText.slice(0, 260),
          artDirection: buildLocalArtDirection(prompt, style, bodyZone),
        },
        { status: 200 }
      );
    }

    const result = await geminiRes.json();
    const candidates = result?.candidates ?? [];
    const responseParts = candidates[0]?.content?.parts ?? [];

    let generatedImage: string | null = null;
    let assistantNote = "";

    for (const part of responseParts) {
      if (part?.inlineData?.data) {
        const mime = part.inlineData.mimeType || "image/png";
        generatedImage = `data:${mime};base64,${part.inlineData.data}`;
      } else if (part?.text) {
        assistantNote += part.text;
      }
    }

    if (generatedImage) {
      return NextResponse.json({
        mode: "gemini_ai",
        aiEnhanced: true,
        imageDataUrl: generatedImage,
        note: assistantNote || "Tatuaje renderizado con Inteligencia Artificial de Gemini.",
        artDirection: buildLocalArtDirection(prompt, style, bodyZone),
      });
    }

    return NextResponse.json({
      mode: "local_engine",
      aiEnhanced: false,
      message: "Gemini no devolvió imagen en esta solicitud; usando motor interactivo en vivo.",
      artDirection: buildLocalArtDirection(prompt, style, bodyZone),
    });
  } catch (error) {
    console.error("AI Tattoo API error:", error);
    return NextResponse.json(
      {
        mode: "local_engine",
        aiEnhanced: false,
        message: "Error procesando solicitud IA; motor interactivo local activo.",
      },
      { status: 200 }
    );
  }
}

function stripDataUrlPrefix(input: string): { mimeType: string; data: string } {
  const match = input.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.*)$/);
  if (match) {
    return { mimeType: match[1], data: match[2] };
  }
  return { mimeType: "image/jpeg", data: input };
}

function buildLocalArtDirection(prompt: string, style: string, bodyZone: string) {
  const lower = (prompt + " " + style).toLowerCase();
  let recommendedArtist = "Gabriel Zamora";
  let matchedFlashId = "compass-skull";

  if (lower.includes("katana") || lower.includes("zoro") || lower.includes("espada") || lower.includes("sakura")) {
    recommendedArtist = "Gabriel Zamora";
    matchedFlashId = "three-katanas";
  } else if (lower.includes("fruta") || lower.includes("gomu") || lower.includes("haki") || lower.includes("rayo") || lower.includes("blackwork")) {
    recommendedArtist = "Mateo Cruz";
    matchedFlashId = "devil-fruit";
  } else if (lower.includes("mariposa") || lower.includes("polilla") || lower.includes("luna") || lower.includes("animal") || lower.includes("fineline") || lower.includes("delicado")) {
    recommendedArtist = "Renata Vega";
    matchedFlashId = "animal-moth";
  } else if (lower.includes("piercing") || lower.includes("perfor")) {
    recommendedArtist = "Karla Alarcón";
    matchedFlashId = "animal-moth";
  } else if (lower.includes("grand line") || lower.includes("logo") || lower.includes("gl")) {
    recommendedArtist = "Gabriel Zamora";
    matchedFlashId = "gl-compass-emblem";
  }

  return {
    recommendedArtist,
    matchedFlashId,
    tip: `Para ${bodyZone} en estilo ${style}, recomendamos ajustar la opacidad al 82-88% y activar el modo "Tinta Curada" o "Transfer Morado" para ver el stencil real.`,
  };
}
