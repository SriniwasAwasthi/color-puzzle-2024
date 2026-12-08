export type TileSkinId =
  | "classic"
  | "neon"
  | "glass"
  | "pixel"
  | "gems"
  | "cyber_matrix"
  | "hologram"
  | "obsidian_gold"
  | "volcanic"
  | "arctic"
  | "sakura"
  | "steampunk"
  | "vaporwave"
  | "zodiac"
  | "monochrome"
  | "emerald_circuit"
  | "aurora";
export type ParticleThemeId = "standard" | "sparks" | "shockwave" | "confetti";

export interface TileSkinDef {
  id: TileSkinId;
  name: string;
  desc: string;
  price: number;
  preview: string;
}

export interface ParticleThemeDef {
  id: ParticleThemeId;
  name: string;
  desc: string;
  price: number;
  preview: string;
}

export const TILE_SKINS: TileSkinDef[] = [
  {
    id: "classic",
    name: "Classic Gloss",
    desc: "Signature glossy gradients with crisp 3D depth.",
    price: 0,
    preview: "🎨",
  },
  {
    id: "neon",
    name: "Neon Cyber",
    desc: "Dark obsidian tiles with electric cyber glow edges.",
    price: 250,
    preview: "⚡",
  },
  {
    id: "glass",
    name: "Liquid Glass",
    desc: "Frosted translucent crystals with luminous borders.",
    price: 350,
    preview: "🫧",
  },
  {
    id: "pixel",
    name: "Retro Arcade",
    desc: "Sharp 8-bit chiptune borders & crisp pixel shadows.",
    price: 400,
    preview: "👾",
  },
  {
    id: "gems",
    name: "Cosmic Gems",
    desc: "Each power of 2 displays an evolving gem or planet emblem!",
    price: 550,
    preview: "💎",
  },
  {
    id: "cyber_matrix",
    name: "Matrix Code",
    desc: "CRT phosphor-green terminal tiles with crisp hacker scanlines.",
    price: 450,
    preview: "🖥️",
  },
  {
    id: "hologram",
    name: "Holo Prism",
    desc: "Iridescent prismatic foil tiles with luminous chrome rims.",
    price: 600,
    preview: "🌈",
  },
  {
    id: "obsidian_gold",
    name: "Obsidian Gold",
    desc: "Royal jet-black slate inlaid with 24K gilded gold borders.",
    price: 650,
    preview: "🔱",
  },
  {
    id: "volcanic",
    name: "Magma Core",
    desc: "Charred volcanic basalt glowing with molten lava fissures.",
    price: 500,
    preview: "🌋",
  },
  {
    id: "arctic",
    name: "Glacier Frost",
    desc: "Crystalline sub-zero ice blocks with polar diamond shimmer.",
    price: 450,
    preview: "❄️",
  },
  {
    id: "sakura",
    name: "Sakura Silk",
    desc: "Soft Kyoto blossom gradients with warm lacquer petal edges.",
    price: 480,
    preview: "🌸",
  },
  {
    id: "steampunk",
    name: "Brass Clockwork",
    desc: "Riveted bronze and copper plates forged with vintage patina.",
    price: 520,
    preview: "⚙️",
  },
  {
    id: "vaporwave",
    name: "Synthwave 84",
    desc: "Electric magenta & sunset cyan chrome from the neon arcade.",
    price: 580,
    preview: "🌆",
  },
  {
    id: "zodiac",
    name: "Celestial Zodiac",
    desc: "Midnight astral tiles stamped with celestial star emblems!",
    price: 700,
    preview: "🌙",
  },
  {
    id: "monochrome",
    name: "Ink & Paper",
    desc: "High-contrast Swiss monochrome tiles with architectural lines.",
    price: 380,
    preview: "🖋️",
  },
  {
    id: "emerald_circuit",
    name: "PCB Circuit",
    desc: "Silicon motherboard tiles etched with gold trace pathways.",
    price: 540,
    preview: "🔋",
  },
  {
    id: "aurora",
    name: "Solar Aurora",
    desc: "Bioluminescent polar ribbons of emerald, teal, and violet.",
    price: 620,
    preview: "🌌",
  },
];

export const PARTICLE_THEMES: ParticleThemeDef[] = [
  {
    id: "standard",
    name: "Soft Glow",
    desc: "Subtle floating score popups on merges.",
    price: 0,
    preview: "✨",
  },
  {
    id: "sparks",
    name: "Electric Sparks",
    desc: "High-velocity radial sparks fly out of 16+ merges.",
    price: 200,
    preview: "🎇",
  },
  {
    id: "shockwave",
    name: "Pulse Rings",
    desc: "Expanding neon shockwave rings ripple from every merge.",
    price: 300,
    preview: "💫",
  },
  {
    id: "confetti",
    name: "Prism Burst",
    desc: "Colorful mini-confetti cannons fire on big 128+ merges!",
    price: 450,
    preview: "🎊",
  },
];

export const GEM_EMBLEMS: Record<number, string> = {
  2: "💧",
  4: "🍃",
  8: "🔥",
  16: "⚡",
  32: "🔮",
  64: "💎",
  128: "🌙",
  256: "☀️",
  512: "🪐",
  1024: "☄️",
  2024: "👑",
  4096: "🌌",
};

export const ZODIAC_EMBLEMS: Record<number, string> = {
  2: "✦",
  4: "☽",
  8: "♈",
  16: "♌",
  32: "♏",
  64: "♐",
  128: "♒",
  256: "☉",
  512: "♄",
  1024: "♆",
  2024: "✧",
  4096: "🌌",
};
