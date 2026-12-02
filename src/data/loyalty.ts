export type MissionId =
  | "support_crew"
  | "inspect_artist"
  | "try_ai_lab"
  | "create_wanted"
  | "complete_quiz"
  | "spin_wheel";

export interface LoyaltyMission {
  id: MissionId;
  title: string;
  description: string;
  rewardBerries: number;
  targetHref: string;
}

export interface LoyaltyIslandTier {
  stampNumber: number;
  islandName: string;
  seaTag: string;
  perkTitle: string;
  perkDetail: string;
  discountPercent: number;
}

export interface UnlockedVoucher {
  id: string;
  code: string;
  title: string;
  discountPercent: number;
  source: "ruleta" | "fidelidad" | "mision";
  unlockedAt: string;
}

export interface PiratePassportState {
  pirateAlias: string;
  berriesXp: number;
  completedMissions: MissionId[];
  studioStamps: number; // 0 to 6 real studio visit stamps
  spinsAvailable: number;
  vouchers: UnlockedVoucher[];
  activeVoucherId: string | null;
}

export const LOYALTY_MISSIONS: LoyaltyMission[] = [
  {
    id: "support_crew",
    title: "Impulsa a la Tripulación",
    description: "Da +Seguir en cualquier cartel WANTED o sincroniza seguidores.",
    rewardBerries: 1_000_000,
    targetHref: "#tripulacion",
  },
  {
    id: "inspect_artist",
    title: "Revisa un Expediente",
    description: "Abre el perfil completo y redes de un tatuador o perforadora.",
    rewardBerries: 1_500_000,
    targetHref: "#tripulacion",
  },
  {
    id: "try_ai_lab",
    title: "Prueba tu Tinta con IA",
    description: "Experimenta en el Espejo del Nuevo Mundo (flash, filtro o IA).",
    rewardBerries: 2_500_000,
    targetHref: "#probador-ia",
  },
  {
    id: "create_wanted",
    title: "Ponle Precio a tu Cabeza",
    description: "Personaliza o descarga tu propio cartel WANTED.",
    rewardBerries: 2_000_000,
    targetHref: "#crea-tu-wanted",
  },
  {
    id: "complete_quiz",
    title: "Calibra tu Log Pose",
    description: "Descubre tu Fruta del Diablo de tinta en el quiz interactivo.",
    rewardBerries: 2_000_000,
    targetHref: "#log-pose",
  },
  {
    id: "spin_wheel",
    title: "Gira el Timón del Tesoro",
    description: "Usa tu giro de bienvenida en la ruleta de recompensas.",
    rewardBerries: 1_500_000,
    targetHref: "#club-fidelidad",
  },
];

export const ISLAND_STAMP_TIERS: LoyaltyIslandTier[] = [
  {
    stampNumber: 1,
    islandName: "East Blue",
    seaTag: "1ª Visita",
    perkTitle: "Sticker Pack Holográfico",
    perkDetail: "Pack oficial de calcomanías Grand Line gratis en tu primera cita.",
    discountPercent: 0,
  },
  {
    stampNumber: 2,
    islandName: "Alabasta",
    seaTag: "2ª Visita",
    perkTitle: "10% OFF en Tinta o Piercing",
    perkDetail: "Descuento directo en tu segunda sesión o curaduría con Karla.",
    discountPercent: 10,
  },
  {
    stampNumber: 3,
    islandName: "Water 7",
    seaTag: "3ª Visita",
    perkTitle: "Retoque o Upgrade Titanio",
    perkDetail: "Retoque gratis de pieza previa o upgrade de joyería premium.",
    discountPercent: 10,
  },
  {
    stampNumber: 4,
    islandName: "Sabaody",
    seaTag: "4ª Visita",
    perkTitle: "15% OFF Proyecto Anime",
    perkDetail: "15% de descuento en tatuajes medianos, blackwork o manga.",
    discountPercent: 15,
  },
  {
    stampNumber: 5,
    islandName: "País de Wano",
    seaTag: "5ª Visita",
    perkTitle: "Mini Flash / Piercing Básico",
    perkDetail: "Sesión bono especial en flash seleccionado o perforación básica.",
    discountPercent: 15,
  },
  {
    stampNumber: 6,
    islandName: "Laugh Tale",
    seaTag: "VIP Yonko",
    perkTitle: "25% OFF Manga + Poster Impreso",
    perkDetail: "25% OFF en proyecto grande, agenda VIP y tu Cartel Wanted impreso.",
    discountPercent: 25,
  },
];

export interface WheelPrize {
  id: string;
  label: string;
  shortLabel: string;
  discountPercent: number;
  bonusBerries: number;
  color: string;
  codePrefix: string;
}

export const WHEEL_PRIZES: WheelPrize[] = [
  {
    id: "off-10",
    label: "10% OFF en tu próximo Tatuaje",
    shortLabel: "10% OFF Tinta",
    discountPercent: 10,
    bonusBerries: 1_000_000,
    color: "#9333EA",
    codePrefix: "GL10",
  },
  {
    id: "piercing-20",
    label: "20% OFF en 2ª Perforación (Karla)",
    shortLabel: "20% Piercing",
    discountPercent: 10,
    bonusBerries: 1_500_000,
    color: "#D97706",
    codePrefix: "GLPR",
  },
  {
    id: "stickers",
    label: "Sticker Pack Grand Line GRATIS",
    shortLabel: "Stickers VIP",
    discountPercent: 5,
    bonusBerries: 2_000_000,
    color: "#2563EB",
    codePrefix: "GLST",
  },
  {
    id: "off-15",
    label: "15% OFF en Flash One Piece",
    shortLabel: "15% Flash OP",
    discountPercent: 15,
    bonusBerries: 2_500_000,
    color: "#DB2777",
    codePrefix: "GLOP",
  },
  {
    id: "boceto",
    label: "Boceto Custom Prioritario GRATIS",
    shortLabel: "Boceto Gratis",
    discountPercent: 5,
    bonusBerries: 2_000_000,
    color: "#059669",
    codePrefix: "GLBC",
  },
  {
    id: "yonko-berries",
    label: "Cofre Haki: +5M Berries + 12% OFF",
    shortLabel: "12% + 5M ฿",
    discountPercent: 12,
    bonusBerries: 5_000_000,
    color: "#7C3AED",
    codePrefix: "GLHK",
  },
];

export const INITIAL_PASSPORT: PiratePassportState = {
  pirateAlias: "RECLUTA GRAND LINE",
  berriesXp: 500_000,
  completedMissions: [],
  studioStamps: 1, // Starts with 1 welcome web-registration stamp so progress feels rewarding immediately!
  spinsAvailable: 1,
  vouchers: [],
  activeVoucherId: null,
};

export function getPirateLoyaltyRank(berriesXp: number, stamps: number): {
  rankTitle: string;
  nextRankTitle: string;
  progressPercent: number;
  badgeColor: string;
} {
  const score = berriesXp + stamps * 3_000_000;
  if (score >= 22_000_000) {
    return {
      rankTitle: "YONKO VIP · LAUGH TALE",
      nextRankTitle: "Rango Máximo Alcanzado",
      progressPercent: 100,
      badgeColor: "#F5B731",
    };
  }
  if (score >= 14_000_000) {
    return {
      rankTitle: "SHICHIBUKAI DE TINTA",
      nextRankTitle: "Yonko VIP (฿22M)",
      progressPercent: Math.min(100, Math.round(((score - 14_000_000) / 8_000_000) * 100)),
      badgeColor: "#EC4899",
    };
  }
  if (score >= 8_000_000) {
    return {
      rankTitle: "SUPERNOVA DEL GRAND LINE",
      nextRankTitle: "Shichibukai (฿14M)",
      progressPercent: Math.min(100, Math.round(((score - 8_000_000) / 6_000_000) * 100)),
      badgeColor: "#A855F7",
    };
  }
  if (score >= 4_000_000) {
    return {
      rankTitle: "NAVEGANTE FIEL",
      nextRankTitle: "Supernova (฿8M)",
      progressPercent: Math.min(100, Math.round(((score - 4_000_000) / 4_000_000) * 100)),
      badgeColor: "#38BDF8",
    };
  }
  return {
    rankTitle: "RECLUTA DEL EAST BLUE",
    nextRankTitle: "Navegante Fiel (฿4M)",
    progressPercent: Math.min(100, Math.round((score / 4_000_000) * 100)),
    badgeColor: "#34D399",
  };
}

export function generateVoucherCode(prefix: string): string {
  const num = Math.floor(100 + Math.random() * 900);
  return `${prefix}-${num}`;
}
