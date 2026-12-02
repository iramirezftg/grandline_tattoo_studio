import { NextRequest, NextResponse } from "next/server";
import { INITIAL_CREW, calculateBounty } from "@/data/studio";

/**
 * Dynamic Bounty Sync API
 *
 * Connects Instagram / social follower counts to each tattoo artist's One Piece Bounty.
 *
 * Production integration options (configured via .env.local):
 * - INSTAGRAM_ACCESS_TOKEN + INSTAGRAM_IG_USER_IDS (JSON map: {"gabriel-zamora":"17841...","karla-alarcon":"17841..."})
 *   Uses official Meta Instagram Graph API:
 *   GET https://graph.facebook.com/v21.0/{ig-user-id}?fields=followers_count,username&access_token={token}
 *
 * When credentials are not set, runs in Live Studio Simulation Mode so the app works
 * immediately out-of-the-box with dynamic follower updates and instant bounty recalculation.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("mode") || "auto";

  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const igUserIdsRaw = process.env.INSTAGRAM_IG_USER_IDS;

  // Attempt live Instagram Graph API if configured
  if (accessToken && igUserIdsRaw && mode !== "simulate") {
    try {
      const idMap: Record<string, string> = JSON.parse(igUserIdsRaw);
      const updates: Record<string, { followers: number; bounty: number; source: string }> = {};

      await Promise.all(
        INITIAL_CREW.map(async (artist) => {
          const igId = idMap[artist.id];
          if (!igId) return;
          const res = await fetch(
            `https://graph.facebook.com/v21.0/${igId}?fields=followers_count,username&access_token=${accessToken}`,
            { next: { revalidate: 300 } }
          );
          if (res.ok) {
            const data = await res.json();
            if (typeof data.followers_count === "number") {
              updates[artist.id] = {
                followers: data.followers_count,
                bounty: calculateBounty(data.followers_count, artist.bountyPerFollower),
                source: "instagram_graph_api",
              };
            }
          }
        })
      );

      if (Object.keys(updates).length > 0) {
        return NextResponse.json({
          connected: true,
          provider: "Instagram Graph API",
          syncedAt: new Date().toISOString(),
          updates,
        });
      }
    } catch (error) {
      console.error("Instagram Graph API sync error:", error);
    }
  }

  // Live Studio Telemetry fallback (realistic incremental growth pulse)
  const updates: Record<string, { delta: number; source: string }> = {};
  for (const artist of INITIAL_CREW) {
    // Small realistic organic follower gain when syncing
    const delta = Math.floor(Math.random() * 8) + 1;
    updates[artist.id] = {
      delta,
      source: "grand_line_live_pulse",
    };
  }

  return NextResponse.json({
    connected: false,
    provider: "Grand Line Live Pulse (Conecta tu Instagram Graph API en .env.local)",
    syncedAt: new Date().toISOString(),
    updates,
  });
}
