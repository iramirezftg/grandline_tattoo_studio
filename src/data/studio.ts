export interface ArtistSocials {
  instagram: string;
  instagramUrl: string;
  tiktok?: string;
  tiktokUrl?: string;
  whatsappMessage: string;
}

export interface ArtistSkillStat {
  label: string;
  value: number; // 0 - 100
}

export interface PortfolioPiece {
  id: string;
  title: string;
  style: string;
  image: string;
  hours: string;
}

export interface CrewArtist {
  id: string;
  name: string;
  epithet: string; // e.g., "Capitán del Manga"
  role: string;
  statusTag: "DEAD OR ALIVE" | "ONLY ALIVE";
  marineRank: string; // e.g., "YONKO DE LA TINTA"
  wantedCrime: string;
  bio: string;
  portrait: string;
  originalPoster?: string;
  portraitScale?: number;
  followers: number; // Base Instagram followers
  bountyPerFollower: number; // Berry multiplier (e.g., 10000 => 2,100 followers = ฿ 21,000,000)
  reviewsBonusBounty?: number;
  specialties: string[];
  accentColor: string;
  experienceYears: number;
  tattoosCompleted: number;
  availability: string;
  socials: ArtistSocials;
  stats: ArtistSkillStat[];
  portfolio: PortfolioPiece[];
  isVerifiedOriginalCrew: boolean;
}

export interface TattooFlash {
  id: string;
  name: string;
  artistId: string;
  style: "One Piece" | "Anime & Manga" | "Blackwork" | "Fineline" | "Náutico";
  image: string;
  recommendedZone: string;
  estimatedPriceMxn: string;
  berryCost: number;
  difficulty: "East Blue" | "Grand Line" | "Nuevo Mundo";
  description: string;
  isSvgLogo?: boolean;
}

export const STUDIO_INFO = {
  name: "Grand Line Tattoo Studio",
  shortName: "Grand Line",
  tagline: "Tinta legendaria inspirada en el Nuevo Mundo",
  instagramHandle: "@grandline.tattoo",
  instagramUrl: "https://instagram.com/grandline.tattoo",
  whatsappDisplay: "785 688 1665",
  whatsappNumber: "527856881665", // Mexico format ready, easily customizable
  location: "Grand Line HQ · Agenda Abierta",
  hours: "Mar – Sáb · 11:00 AM – 8:00 PM",
  bountyMultiplierDefault: 10000,
};

export const INITIAL_CREW: CrewArtist[] = [
  {
    id: "gabriel-zamora",
    name: "GABRIEL ZAMORA",
    epithet: "Sombrero de Tinta · Capitán",
    role: "Tatuador Especialista en Cómic & Anime",
    statusTag: "DEAD OR ALIVE",
    marineRank: "CAPITÁN · SUPERNOVA",
    wantedCrime:
      "BUSCADO POR HACER TATUAJES INCREÍBLES Y SU ESPECIALIDAD EN CÓMICS Y ANIME. CONSIDERADO ALTAMENTE PELIGROSO POR SU ARTE.",
    bio: "Capitán de Grand Line Tattoo Studio. Especialista en paneles de manga, piezas de One Piece, blackwork dinámico y color estilo cómic con líneas de precisión quirúrgica. Cada pieza se diseña desde cero como si saliera directo de las páginas de Eiichiro Oda.",
    portrait: "/crew/gabriel-portrait.jpg",
    originalPoster: "/crew/gabriel-poster-original.jpg",
    followers: 2100,
    bountyPerFollower: 10000, // 2,100 * 10,000 = ฿ 21,000,000- (matches his real Wanted Poster!)
    specialties: ["Anime & Manga", "Cómics", "One Piece Custom", "Blackwork"],
    accentColor: "#A855F7",
    experienceYears: 6,
    tattoosCompleted: 640,
    availability: "Agenda abierta · Próxima semana",
    socials: {
      instagram: "@grandline.tattoo",
      instagramUrl: "https://instagram.com/grandline.tattoo",
      tiktok: "@grandline.tattoo",
      tiktokUrl: "https://tiktok.com/@grandline.tattoo",
      whatsappMessage:
        "¡Hola Gabriel! Vi tu cartel WANTED en la app de Grand Line Tattoo Studio y quiero cotizar un tatuaje estilo anime/cómic.",
    },
    stats: [
      { label: "Anime & Manga", value: 99 },
      { label: "Cómic & Línea", value: 96 },
      { label: "Blackwork", value: 93 },
      { label: "Diseño Custom", value: 98 },
    ],
    portfolio: [
      {
        id: "gz-1",
        title: "Olas del Nuevo Mundo · Manga Sleeve",
        style: "Anime Blackwork",
        image: "/portfolio/anime-blackwork.jpg",
        hours: "4.5 hrs",
      },
      {
        id: "gz-2",
        title: "Flash Brújula Jolly Roger",
        style: "One Piece Custom",
        image: "/flash/compass-skull-waves.jpg",
        hours: "3 hrs",
      },
      {
        id: "gz-3",
        title: "Santoryu · Tres Katanas & Sakura",
        style: "Manga Fineline",
        image: "/flash/three-katanas-sakura.jpg",
        hours: "3.5 hrs",
      },
    ],
    isVerifiedOriginalCrew: true,
  },
  {
    id: "karla-alarcon",
    name: "KARLA ALARCÓN",
    epithet: "Reina del Piercing & Animal Print",
    role: "Perforadora Profesional & Curaduría Corporal",
    statusTag: "DEAD OR ALIVE",
    marineRank: "COMANDANTE · ESTILO LETAL",
    wantedCrime:
      "BUSCADA POR HACER PERFORACIONES MUY BONITAS Y SER ADICTA AL ANIMAL PRINT. CONSIDERADA ALTAMENTE PELIGROSA POR SU ESTILO Y ARTE.",
    bio: "Maestra en perforación corporal, curaduría de oreja (ear styling) y joyería de titanio grado implante. Reconocida por su vibra estética inconfundible, técnica limpia sin trauma y diseños personalizados que combinan rebeldía juvenil con elegancia.",
    portrait: "/crew/karla-portrait.jpg",
    originalPoster: "/crew/karla-poster-original.jpg",
    followers: 2020,
    bountyPerFollower: 10000, // 2,020 * 10,000 = ฿ 20,200,000- (matches her real Wanted Poster!)
    specialties: ["Ear Curating", "Septum & Facial", "Joyería Titanio", "Estética Animal Print"],
    accentColor: "#F5B731",
    experienceYears: 5,
    tattoosCompleted: 980,
    availability: "Citas disponibles esta semana",
    socials: {
      instagram: "@grandline.tattoo",
      instagramUrl: "https://instagram.com/grandline.tattoo",
      tiktok: "@grandline.tattoo",
      tiktokUrl: "https://tiktok.com/@grandline.tattoo",
      whatsappMessage:
        "¡Hola Karla! Vi tu cartel WANTED en Grand Line Tattoo Studio y me gustaría agendar una perforación / curaduría.",
    },
    stats: [
      { label: "Curaduría de Oreja", value: 99 },
      { label: "Precisión & Higiene", value: 100 },
      { label: "Joyería & Estilo", value: 98 },
      { label: "Atención & Aftercare", value: 97 },
    ],
    portfolio: [
      {
        id: "ka-1",
        title: "Curated Gold & Silver Constellation",
        style: "Ear Styling",
        image: "/portfolio/curated-piercing.jpg",
        hours: "45 min",
      },
      {
        id: "ka-2",
        title: "Polilla Animal Print & Luna",
        style: "Estética Flash",
        image: "/flash/ornamental-moth-moon.jpg",
        hours: "2 hrs",
      },
    ],
    isVerifiedOriginalCrew: true,
  },
  {
    id: "mateo-cruz",
    name: "MATEO CRUZ",
    epithet: "Espadachín del Blackwork",
    role: "Artista Invitado · Blackwork & Neo-Japonés",
    statusTag: "DEAD OR ALIVE",
    marineRank: "OFICIAL · GRAN LINE",
    wantedCrime:
      "BUSCADO POR TRAZOS DE TINTA NEGRA MÁS AFILADOS QUE UNA KATANA Y SOMBRAS EN DOTWORK IMPOSIBLES DE IGNORAR.",
    bio: "Especialista en blackwork contundente, grabado medieval/náutico, dotwork y composiciones japonesas. Ideal para piezas de gran impacto visual en antebrazo, hombro o espalda.",
    portrait: "/crew/mateo-portrait.jpg",
    followers: 1680,
    bountyPerFollower: 10000, // ฿ 16,800,000-
    specialties: ["Blackwork", "Dotwork", "Neo-Japonés", "Grabado Náutico"],
    accentColor: "#38BDF8",
    experienceYears: 4,
    tattoosCompleted: 410,
    availability: "Turnos disponibles · Jue a Sáb",
    socials: {
      instagram: "@grandline.tattoo",
      instagramUrl: "https://instagram.com/grandline.tattoo",
      whatsappMessage:
        "¡Hola! Quiero cotizar un tatuaje estilo Blackwork / Neo-Japonés en Grand Line Tattoo Studio.",
    },
    stats: [
      { label: "Blackwork", value: 97 },
      { label: "Dotwork", value: 94 },
      { label: "Neo-Japonés", value: 91 },
      { label: "Sombras", value: 95 },
    ],
    portfolio: [
      {
        id: "mc-1",
        title: "Fruta del Diablo · Grabado Haki",
        style: "Dotwork & Engraving",
        image: "/flash/devil-fruit-lightning.jpg",
        hours: "3 hrs",
      },
      {
        id: "mc-2",
        title: "Olas Blackwork Antebrazo",
        style: "Blackwork Japonés",
        image: "/portfolio/anime-blackwork.jpg",
        hours: "5 hrs",
      },
    ],
    isVerifiedOriginalCrew: false,
  },
  {
    id: "renata-vega",
    name: "RENATA VEGA",
    epithet: "Navegante del Fineline",
    role: "Artista Residente · Fineline & Micro-Ornamental",
    statusTag: "ONLY ALIVE",
    marineRank: "NAVEGANTE · NUEVO MUNDO",
    wantedCrime:
      "BUSCADA POR CREAR LÍNEAS TAN FINAS COMO UN MAPA DEL TESORO Y PIEZAS BOTÁNICAS ALTAMENTE ADICTIVAS.",
    bio: "Cartógrafa de la piel especializada en fineline delicado, micro-ornamental, brújulas minimalistas y diseños botánicos con toques de anime sutil. Perfecta para tu primer tatuaje o piezas detalladas.",
    portrait: "/crew/renata-portrait.jpg",
    portraitScale: 1.09,
    followers: 1850,
    bountyPerFollower: 10000, // ฿ 18,500,000-
    specialties: ["Fineline", "Ornamental", "Botánico", "Primer Tatuaje"],
    accentColor: "#EC4899",
    experienceYears: 4,
    tattoosCompleted: 520,
    availability: "Citas abiertas · Mar a Vie",
    socials: {
      instagram: "@grandline.tattoo",
      instagramUrl: "https://instagram.com/grandline.tattoo",
      whatsappMessage:
        "¡Hola! Me interesa agendar un tatuaje estilo Fineline / Ornamental en Grand Line Tattoo Studio.",
    },
    stats: [
      { label: "Fineline", value: 98 },
      { label: "Ornamental", value: 95 },
      { label: "Micro-Detalle", value: 96 },
      { label: "Composición", value: 94 },
    ],
    portfolio: [
      {
        id: "rv-1",
        title: "Polilla Lunar & Animal Print",
        style: "Fineline Ornamental",
        image: "/flash/ornamental-moth-moon.jpg",
        hours: "2 hrs",
      },
      {
        id: "rv-2",
        title: "Tres Katanas & Pétalos Sakura",
        style: "Manga Fineline",
        image: "/flash/three-katanas-sakura.jpg",
        hours: "3 hrs",
      },
    ],
    isVerifiedOriginalCrew: false,
  },
];

export const TATTOO_FLASHES: TattooFlash[] = [
  {
    id: "compass-skull",
    name: "Brújula Jolly Roger",
    artistId: "gabriel-zamora",
    style: "One Piece",
    image: "/flash/compass-skull-waves.jpg",
    recommendedZone: "Antebrazo / Hombro",
    estimatedPriceMxn: "$2,400 – $3,200 MXN",
    berryCost: 2400000,
    difficulty: "Nuevo Mundo",
    description: "Rosa de los vientos náutica fusionada con calavera pirata y olas japonesas.",
  },
  {
    id: "three-katanas",
    name: "Santoryu & Sakura",
    artistId: "gabriel-zamora",
    style: "Anime & Manga",
    image: "/flash/three-katanas-sakura.jpg",
    recommendedZone: "Antebrazo / Pantorrilla",
    estimatedPriceMxn: "$2,200 – $2,900 MXN",
    berryCost: 2200000,
    difficulty: "Grand Line",
    description: "Tres katanas cruzadas con pinceladas sumi-e y pétalos de cerezo.",
  },
  {
    id: "devil-fruit",
    name: "Fruta del Diablo · Haki",
    artistId: "mateo-cruz",
    style: "Blackwork",
    image: "/flash/devil-fruit-lightning.jpg",
    recommendedZone: "Hombro / Brazo",
    estimatedPriceMxn: "$1,900 – $2,600 MXN",
    berryCost: 1900000,
    difficulty: "Grand Line",
    description: "Fruta espiral en dotwork y grabado con destellos eléctricos de Haki.",
  },
  {
    id: "animal-moth",
    name: "Polilla Lunar & Print",
    artistId: "renata-vega",
    style: "Fineline",
    image: "/flash/ornamental-moth-moon.jpg",
    recommendedZone: "Antebrazo / Esternón",
    estimatedPriceMxn: "$1,600 – $2,200 MXN",
    berryCost: 1600000,
    difficulty: "East Blue",
    description: "Polilla ornamental en línea fina con detalles animal print y luna creciente.",
  },
  {
    id: "gl-compass-emblem",
    name: "Emblema Grand Line GL",
    artistId: "gabriel-zamora",
    style: "Náutico",
    image: "/brand/logo-monogram-bw.jpg",
    recommendedZone: "Antebrazo / Muñeca / Pecho",
    estimatedPriceMxn: "$1,500 – $2,100 MXN",
    berryCost: 1500000,
    difficulty: "East Blue",
    description: "El monograma oficial de la brújula Grand Line para verdaderos miembros de la tripulación.",
  },
];

export const DEMO_CANVASES = [
  {
    id: "forearm",
    label: "Antebrazo (Demo)",
    image: "/demos/forearm-demo.jpg",
    defaultPos: { x: 50, y: 50, scale: 34, rotate: -18 },
  },
  {
    id: "shoulder",
    label: "Hombro / Brazo (Demo)",
    image: "/demos/shoulder-demo.jpg",
    defaultPos: { x: 47, y: 44, scale: 32, rotate: -4 },
  },
];

export function calculateBounty(followers: number, multiplier: number, bonus = 0): number {
  return Math.max(100000, Math.round(followers * multiplier + bonus));
}

export function formatBerries(amount: number): string {
  return amount.toLocaleString("en-US");
}

export function getBountyRank(bounty: number): {
  title: string;
  color: string;
  tier: string;
} {
  if (bounty >= 50_000_000) {
    return { title: "YONKO DE LA TINTA", color: "#F5B731", tier: "EMPERADOR" };
  }
  if (bounty >= 30_000_000) {
    return { title: "SHICHIBUKAI", color: "#A855F7", tier: "LEYENDA" };
  }
  if (bounty >= 20_000_000) {
    return { title: "SUPERNOVA · GRAND LINE", color: "#EC4899", tier: "PELIGROSO" };
  }
  if (bounty >= 10_000_000) {
    return { title: "CAPITÁN DEL GRAND LINE", color: "#38BDF8", tier: "BUSCADO" };
  }
  return { title: "NOVATO DEL EAST BLUE", color: "#34D399", tier: "PROMESA" };
}

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${STUDIO_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
