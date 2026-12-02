"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CrewArtist,
  INITIAL_CREW,
  TATTOO_FLASHES,
  calculateBounty,
} from "@/data/studio";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { CrewSection } from "@/components/CrewSection";
import { ArtistModal } from "@/components/ArtistModal";
import { AITattooTryOn } from "@/components/AITattooTryOn";
import { WantedCreatorSection } from "@/components/WantedCreatorSection";
import { LogPoseQuiz } from "@/components/LogPoseQuiz";
import { TreasureQuoteSection } from "@/components/TreasureQuoteSection";
import { Footer } from "@/components/Footer";

const STORAGE_KEY = "grand-line-crew-v1";

export default function HomePage() {
  const [crew, setCrew] = useState<CrewArtist[]>(INITIAL_CREW);
  const [selectedArtistId, setSelectedArtistId] = useState<string | null>(null);
  const [livePulseEnabled, setLivePulseEnabled] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncNote, setLastSyncNote] = useState("");
  const [labFlashId, setLabFlashId] = useState<string | null>(null);

  // Hydrate persisted crew follower counts from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CrewArtist[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCrew(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Persist crew updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(crew));
    } catch {
      // Ignore storage errors
    }
  }, [crew]);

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
    localStorage.removeItem(STORAGE_KEY);
    setLastSyncNote("Carteles y seguidores restablecidos a los valores oficiales del estudio.");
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
    } catch {
      setLastSyncNote("No se pudo contactar al servidor de sincronización.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleTryStyleInLab = (artistId: string) => {
    const flash =
      TATTOO_FLASHES.find((f) => f.artistId === artistId) || TATTOO_FLASHES[0];
    setLabFlashId(flash.id);
    const el = document.getElementById("probador-ia");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  const handleTryFlashDirect = (flashId: string) => {
    setLabFlashId(flashId);
    const el = document.getElementById("probador-ia");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="min-h-screen relative">
      <Navbar totalCrewBounty={totalCrewBounty} />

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
        onSelectArtist={(artist) => setSelectedArtistId(artist.id)}
        onBoostFollower={handleBoostFollower}
        onUpdateArtistFollowers={handleUpdateArtistFollowers}
        onUpdateMultiplier={handleUpdateMultiplier}
        onAddCrewMember={handleAddCrewMember}
        onResetCrew={handleResetCrew}
      />

      <AITattooTryOn externalFlashId={labFlashId} />

      <WantedCreatorSection />

      <LogPoseQuiz
        onTryFlashInLab={handleTryFlashDirect}
        onOpenArtistById={(artistId) => setSelectedArtistId(artistId)}
      />

      <TreasureQuoteSection crew={crew} />

      <Footer />

      <ArtistModal
        artist={selectedArtist}
        onClose={() => setSelectedArtistId(null)}
        onBoostFollower={handleBoostFollower}
        onTryStyleInLab={handleTryStyleInLab}
      />
    </main>
  );
}
