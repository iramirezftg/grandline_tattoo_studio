"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CrewArtist,
  INITIAL_CREW,
  TATTOO_FLASHES,
  calculateBounty,
} from "@/data/studio";
import {
  INITIAL_PASSPORT,
  ISLAND_STAMP_TIERS,
  LOYALTY_MISSIONS,
  MissionId,
  PiratePassportState,
  UnlockedVoucher,
  WheelPrize,
  generateVoucherCode,
} from "@/data/loyalty";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { CrewSection } from "@/components/CrewSection";
import { ArtistModal } from "@/components/ArtistModal";
import { AITattooTryOn } from "@/components/AITattooTryOn";
import { LoyaltyPassportSection } from "@/components/LoyaltyPassportSection";
import { BodyHakiMap } from "@/components/BodyHakiMap";
import { WantedCreatorSection } from "@/components/WantedCreatorSection";
import { LogPoseQuiz } from "@/components/LogPoseQuiz";
import { TreasureQuoteSection } from "@/components/TreasureQuoteSection";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { AchievementToast, ToastNotice } from "@/components/AchievementToast";

const CREW_STORAGE_KEY = "grand-line-crew-v1";
const PASSPORT_STORAGE_KEY = "grand-line-passport-v1";

const VALID_STAMP_CODES = [
  "GRANDLINE",
  "ONEPIECE",
  "MUGIWARA",
  "HAKI",
  "GABRIEL",
  "KARLA",
  "ZORO",
];

export default function HomePage() {
  const [crew, setCrew] = useState<CrewArtist[]>(INITIAL_CREW);
  const [passport, setPassport] = useState<PiratePassportState>(INITIAL_PASSPORT);
  const [selectedArtistId, setSelectedArtistId] = useState<string | null>(null);
  const [livePulseEnabled, setLivePulseEnabled] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncNote, setLastSyncNote] = useState("");
  const [labFlashId, setLabFlashId] = useState<string | null>(null);
  const [labDemoId, setLabDemoId] = useState<"forearm" | "shoulder" | null>(null);
  const [quoteZoneSelection, setQuoteZoneSelection] = useState<{
    zoneLabel: string;
    isPiercing: boolean;
    nonce: number;
  } | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completedMissionsRef = useRef<Set<MissionId>>(new Set());

  const showToast = useCallback((notice: Omit<ToastNotice, "id">) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ ...notice, id: `${Date.now()}-${Math.random()}` });
    toastTimerRef.current = setTimeout(() => setToast(null), 4500);
  }, []);

  // Hydrate persisted crew & loyalty passport from localStorage
  useEffect(() => {
    try {
      const savedCrew = localStorage.getItem(CREW_STORAGE_KEY);
      if (savedCrew) {
        const parsed = JSON.parse(savedCrew) as CrewArtist[];
        if (Array.isArray(parsed) && parsed.length > 0) setCrew(parsed);
      }
      const savedPassport = localStorage.getItem(PASSPORT_STORAGE_KEY);
      if (savedPassport) {
        const parsed = JSON.parse(savedPassport) as PiratePassportState;
        if (parsed && typeof parsed.berriesXp === "number") {
          const merged = { ...INITIAL_PASSPORT, ...parsed };
          completedMissionsRef.current = new Set(merged.completedMissions);
          setPassport(merged);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CREW_STORAGE_KEY, JSON.stringify(crew));
    } catch {
      // Ignore storage errors
    }
  }, [crew]);

  useEffect(() => {
    try {
      localStorage.setItem(PASSPORT_STORAGE_KEY, JSON.stringify(passport));
    } catch {
      // Ignore storage errors
    }
  }, [passport]);

  // Optional live social follower pulse timer
  useEffect(() => {
    if (!livePulseEnabled) return;
    const interval = setInterval(() => {
      setCrew((prev) => {
        if (prev.length === 0) return prev;
        const randomIndex = Math.floor(Math.random() * prev.length);
        const gain = Math.floor(Math.random() * 4) + 1;
        return prev.map((artist, idx) =>
          idx === randomIndex
            ? { ...artist, followers: artist.followers + gain }
            : artist
        );
      });
    }, 4200);
    return () => clearInterval(interval);
  }, [livePulseEnabled]);

  const completeMission = useCallback(
    (missionId: MissionId) => {
      const def = LOYALTY_MISSIONS.find((m) => m.id === missionId);
      if (!def || completedMissionsRef.current.has(missionId)) return;

      completedMissionsRef.current.add(missionId);
      const nextCount = completedMissionsRef.current.size;
      const earnedExtraSpin = nextCount === 3 || nextCount === 6;

      setPassport((prev) => {
        if (prev.completedMissions.includes(missionId)) return prev;
        return {
          ...prev,
          berriesXp: prev.berriesXp + def.rewardBerries,
          completedMissions: [...prev.completedMissions, missionId],
          spinsAvailable: prev.spinsAvailable + (earnedExtraSpin ? 1 : 0),
        };
      });

      showToast({
        title: def.title,
        subtitle: earnedExtraSpin
          ? "¡Bono desbloqueado! Ganaste +1 giro extra en la Ruleta del Club VIP."
          : "Sumaste Berries a tu Pasaporte Pirata Grand Line.",
        berries: def.rewardBerries,
      });
    },
    [showToast]
  );

  const totalCrewBounty = useMemo(
    () =>
      crew.reduce(
        (acc, artist) =>
          acc +
          calculateBounty(
            artist.followers,
            artist.bountyPerFollower,
            artist.reviewsBonusBounty || 0
          ),
        0
      ),
    [crew]
  );

  const totalFollowers = useMemo(
    () => crew.reduce((acc, artist) => acc + artist.followers, 0),
    [crew]
  );

  const selectedArtist = useMemo(
    () => crew.find((a) => a.id === selectedArtistId) || null,
    [crew, selectedArtistId]
  );

  const handleBoostFollower = (artistId: string, delta: number) => {
    setCrew((prev) =>
      prev.map((a) =>
        a.id === artistId
          ? { ...a, followers: Math.max(0, a.followers + delta) }
          : a
      )
    );
    completeMission("support_crew");
  };

  const handleSelectArtist = (artist: CrewArtist) => {
    setSelectedArtistId(artist.id);
    completeMission("inspect_artist");
  };

  const handleUpdateArtistFollowers = (artistId: string, followers: number) => {
    setCrew((prev) =>
      prev.map((a) =>
        a.id === artistId ? { ...a, followers: Math.max(0, followers) } : a
      )
    );
  };

  const handleUpdateMultiplier = (multiplier: number) => {
    setCrew((prev) =>
      prev.map((a) => ({ ...a, bountyPerFollower: multiplier }))
    );
  };

  const handleAddCrewMember = (member: CrewArtist) => {
    setCrew((prev) => [...prev, member]);
    setLastSyncNote(
      `¡${member.name} se ha unido a la tripulación con cartel WANTED activo!`
    );
  };

  const handleResetCrew = () => {
    setCrew(INITIAL_CREW);
    localStorage.removeItem(CREW_STORAGE_KEY);
    setLastSyncNote(
      "Carteles y seguidores restablecidos a los valores oficiales del estudio."
    );
  };

  const handleSyncInstagram = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch("/api/bounty-sync");
      const data = await res.json();

      if (data.connected && data.updates) {
        setCrew((prev) =>
          prev.map((a) => {
            const u = data.updates[a.id];
            return u ? { ...a, followers: u.followers } : a;
          })
        );
        setLastSyncNote(
          `Recompensas sincronizadas en vivo desde ${data.provider} (${new Date().toLocaleTimeString()}).`
        );
      } else if (data.updates) {
        let totalGain = 0;
        setCrew((prev) =>
          prev.map((a) => {
            const u = data.updates[a.id];
            const delta = u?.delta || Math.floor(Math.random() * 6) + 1;
            totalGain += delta;
            return { ...a, followers: a.followers + delta };
          })
        );
        setLastSyncNote(
          `Sincronización completada (+${totalGain} nuevos seguidores en la tripulación → recompensas actualizadas). ${data.provider}.`
        );
      }
      completeMission("support_crew");
    } catch {
      setLastSyncNote("No se pudo contactar al servidor de sincronización.");
    } finally {
      setIsSyncing(false);
    }
  };

  // Loyalty Studio Stamp Redemption
  const handleClaimStudioStamp = (rawCode: string): { ok: boolean; message: string } => {
    const cleaned = rawCode.trim().toUpperCase();
    if (!cleaned) {
      return { ok: false, message: "Ingresa el código que te dio el estudio (o prueba GRANDLINE)." };
    }
    if (!VALID_STAMP_CODES.includes(cleaned)) {
      return {
        ok: false,
        message: "Código no reconocido. Pide tu código en cabina o usa GRANDLINE para probar.",
      };
    }
    if (passport.studioStamps >= ISLAND_STAMP_TIERS.length) {
      return {
        ok: true,
        message: "¡Ya conquistaste las 6 islas hasta Laugh Tale! Eres Leyenda Yonko VIP.",
      };
    }

    const nextStamp = passport.studioStamps + 1;
    const tier = ISLAND_STAMP_TIERS.find((t) => t.stampNumber === nextStamp);
    const newVoucher: UnlockedVoucher | null =
      tier && tier.discountPercent > 0
        ? {
            id: `stamp-${nextStamp}-${Date.now()}`,
            code: generateVoucherCode(`ISLA${nextStamp}`),
            title: `${tier.islandName}: ${tier.perkTitle}`,
            discountPercent: tier.discountPercent,
            source: "fidelidad",
            unlockedAt: new Date().toISOString(),
          }
        : null;

    setPassport((prev) => ({
      ...prev,
      studioStamps: nextStamp,
      berriesXp: prev.berriesXp + 3_000_000,
      spinsAvailable: prev.spinsAvailable + 1,
      vouchers: newVoucher ? [newVoucher, ...prev.vouchers] : prev.vouchers,
      activeVoucherId: newVoucher ? newVoucher.id : prev.activeVoucherId,
    }));

    showToast({
      title: `¡Isla ${tier?.islandName} Sellada!`,
      subtitle: `${tier?.perkTitle} + 1 giro extra desbloqueados.`,
      berries: 3_000_000,
    });

    return {
      ok: true,
      message: `¡Sello #${nextStamp} (${tier?.islandName}) registrado! Ganaste "${tier?.perkTitle}" y +1 giro en la ruleta.`,
    };
  };

  // Loyalty Wheel Spin Completion
  const handleCompleteWheelSpin = (prize: WheelPrize) => {
    const voucher: UnlockedVoucher = {
      id: `wheel-${Date.now()}`,
      code: generateVoucherCode(prize.codePrefix),
      title: prize.label,
      discountPercent: prize.discountPercent,
      source: "ruleta",
      unlockedAt: new Date().toISOString(),
    };

    completedMissionsRef.current.add("spin_wheel");
    setPassport((prev) => {
      const hasSpinMission = prev.completedMissions.includes("spin_wheel");
      return {
        ...prev,
        spinsAvailable: Math.max(0, prev.spinsAvailable - 1),
        berriesXp: prev.berriesXp + prize.bonusBerries + (hasSpinMission ? 0 : 1_500_000),
        completedMissions: hasSpinMission
          ? prev.completedMissions
          : [...prev.completedMissions, "spin_wheel"],
        vouchers: [voucher, ...prev.vouchers],
        activeVoucherId: voucher.id,
      };
    });

    showToast({
      title: `Cupón ${voucher.code} Ganado`,
      subtitle: `${prize.label} · ¡Ya puedes aplicarlo en tu cotización!`,
      berries: prize.bonusBerries,
    });
  };

  const handleApplyVoucherToQuote = (voucherId: string) => {
    setPassport((prev) => ({ ...prev, activeVoucherId: voucherId }));
    document.getElementById("cotizador")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleTryStyleInLab = (artistId: string) => {
    const flash =
      TATTOO_FLASHES.find((f) => f.artistId === artistId) || TATTOO_FLASHES[0];
    setLabFlashId(flash.id);
    document.getElementById("probador-ia")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleTryFlashDirect = (flashId: string) => {
    setLabFlashId(flashId);
    document.getElementById("probador-ia")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleJumpToTryOnFromMap = (demoId: "forearm" | "shoulder") => {
    setLabDemoId(demoId);
    document.getElementById("probador-ia")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSelectZoneForQuote = (zoneLabel: string, isPiercing: boolean) => {
    setQuoteZoneSelection({ zoneLabel, isPiercing, nonce: Date.now() });
    document.getElementById("cotizador")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="min-h-screen relative">
      <Navbar
        totalCrewBounty={totalCrewBounty}
        studioStamps={passport.studioStamps}
        spinsAvailable={passport.spinsAvailable}
      />

      <HeroSection
        totalCrewBounty={totalCrewBounty}
        totalFollowers={totalFollowers}
        crewCount={crew.length}
      />

      <CrewSection
        crew={crew}
        livePulseEnabled={livePulseEnabled}
        isSyncing={isSyncing}
        lastSyncNote={lastSyncNote}
        onToggleLivePulse={() => setLivePulseEnabled((v) => !v)}
        onSyncInstagram={handleSyncInstagram}
        onSelectArtist={handleSelectArtist}
        onBoostFollower={handleBoostFollower}
        onUpdateArtistFollowers={handleUpdateArtistFollowers}
        onUpdateMultiplier={handleUpdateMultiplier}
        onAddCrewMember={handleAddCrewMember}
        onResetCrew={handleResetCrew}
      />

      <AITattooTryOn
        externalFlashId={labFlashId}
        externalDemoId={labDemoId}
        onLabInteracted={() => completeMission("try_ai_lab")}
      />

      <LoyaltyPassportSection
        passport={passport}
        onUpdateAlias={(alias) =>
          setPassport((prev) => ({ ...prev, pirateAlias: alias }))
        }
        onClaimStudioStamp={handleClaimStudioStamp}
        onCompleteWheelSpin={handleCompleteWheelSpin}
        onApplyVoucherToQuote={handleApplyVoucherToQuote}
      />

      <BodyHakiMap
        onSelectZoneForQuote={handleSelectZoneForQuote}
        onJumpToTryOn={handleJumpToTryOnFromMap}
      />

      <WantedCreatorSection
        onWantedInteracted={() => completeMission("create_wanted")}
      />

      <LogPoseQuiz
        onTryFlashInLab={handleTryFlashDirect}
        onOpenArtistById={(artistId) => {
          setSelectedArtistId(artistId);
          completeMission("inspect_artist");
        }}
        onQuizCompleted={() => completeMission("complete_quiz")}
      />

      <TreasureQuoteSection
        crew={crew}
        externalZone={quoteZoneSelection}
        vouchers={passport.vouchers}
        activeVoucherId={passport.activeVoucherId}
        onSelectVoucher={(voucherId) =>
          setPassport((prev) => ({ ...prev, activeVoucherId: voucherId }))
        }
      />

      <Footer />

      <MobileBottomNav spinsAvailable={passport.spinsAvailable} />

      <AchievementToast toast={toast} onDismiss={() => setToast(null)} />

      <ArtistModal
        artist={selectedArtist}
        onClose={() => setSelectedArtistId(null)}
        onBoostFollower={handleBoostFollower}
        onTryStyleInLab={handleTryStyleInLab}
      />
    </main>
  );
}
