export interface BossConfig {
  name: string;
  title: string;
  emoji: string;
  maxHp: number;
  attackInterval: number; // Moves between boss attacks
  ability: "freeze" | "obstacle" | "bomb";
}

export interface LevelConfig {
  id: number;
  name: string;
  gridSize: number;
  obstacleCount: number;
  targetTile: number;
  targetScore: number;
  movesLimit?: number;
  frozenTilesCount?: number;
  magnetTilesCount?: number;
  doubleScoreTilesCount?: number;
  bombTilesCount?: number;
  wildcardTilesCount?: number;
  portalPairsCount?: number;
  boss?: BossConfig;
  rewardCoins: number;
}

const BOSS_DEFINITIONS: Record<number, BossConfig> = {
  10: {
    name: "Frost Warden",
    title: "Glacier Sentinel",
    emoji: "🧊",
    maxHp: 350,
    attackInterval: 5,
    ability: "freeze",
  },
  20: {
    name: "Obsidian Golem",
    title: "Stone Colossus",
    emoji: "🗿",
    maxHp: 650,
    attackInterval: 6,
    ability: "obstacle",
  },
  30: {
    name: "Chrono Bomber",
    title: "Ticking Menace",
    emoji: "💣",
    maxHp: 1100,
    attackInterval: 5,
    ability: "bomb",
  },
  40: {
    name: "Vortex Titan",
    title: "Rift Weaver",
    emoji: "🌀",
    maxHp: 1800,
    attackInterval: 5,
    ability: "freeze",
  },
  50: {
    name: "Prism Sovereign",
    title: "Sanctuary Guardian",
    emoji: "👑",
    maxHp: 3000,
    attackInterval: 4,
    ability: "bomb",
  },
  60: {
    name: "Nebula Hydra",
    title: "Void Cryo-Beast",
    emoji: "🐙",
    maxHp: 4200,
    attackInterval: 4,
    ability: "freeze",
  },
  70: {
    name: "Quantum Core",
    title: "Monolith Architect",
    emoji: "⚛️",
    maxHp: 5600,
    attackInterval: 5,
    ability: "obstacle",
  },
  75: {
    name: "Infinity Emperor",
    title: "Celestial Overlord",
    emoji: "♾️",
    maxHp: 7500,
    attackInterval: 4,
    ability: "bomb",
  },
};

export const CAMPAIGN_LEVELS: LevelConfig[] = Array.from({ length: 75 }, (_, i) => {
  const id = i + 1;

  // Grid size progression: mixes 3x3, 4x4, 5x5, and 6x6
  let gridSize = 4;
  if ([3, 8, 15, 23, 31, 40, 54, 64].includes(id)) gridSize = 3; // Extreme compact levels
  else if ([7, 14, 22, 30, 39, 48, 53, 58, 63, 68, 72].includes(id)) gridSize = 5; // Spacious / tactical levels
  else if ([45, 50, 56, 62, 67, 70, 74, 75].includes(id)) gridSize = 6; // Mega levels

  // Obstacle count increases with level
  let obstacleCount = 0;
  if (gridSize === 4) {
    obstacleCount = id < 10 ? 0 : id < 25 ? 1 : id < 45 ? 2 : 3;
  } else if (gridSize === 5) {
    obstacleCount = id < 20 ? 1 : id < 45 ? 2 : 3;
  } else if (gridSize === 6) {
    obstacleCount = id < 55 ? 4 : 5;
  } else if (gridSize === 3) {
    obstacleCount = id < 10 ? 0 : 1;
  }

  // Target Tile progression
  let targetTile = 2024;
  if (id < 5) targetTile = 128;
  else if (id < 12) targetTile = 256;
  else if (id < 20) targetTile = 512;
  else if (id < 30) targetTile = 1024;
  else if (id < 45) targetTile = 2024;
  else if (id < 65) targetTile = 4096;
  else targetTile = 8192;

  // Target Score progression
  const targetScore = targetTile * 4 + id * 120;

  // Optional move limit to create urgency in higher levels (skip on boss fights)
  const boss = BOSS_DEFINITIONS[id];
  const movesLimit =
    !boss && id > 10 && id % 3 === 0
      ? Math.max(45, 55 + gridSize * 16 - (id % 12) * 2)
      : undefined;

  // Special tiles counts
  const frozenTilesCount =
    id > 8 && id % 4 === 1 ? (id > 50 ? 2 : 1) : id > 20 && id % 4 === 1 ? 2 : undefined;
  const magnetTilesCount = id > 12 && id % 4 === 2 ? (id > 55 ? 2 : 1) : undefined;
  const doubleScoreTilesCount = id > 10 && id % 4 === 3 ? 1 : undefined;
  const bombTilesCount = id >= 6 && id % 5 === 1 ? (id > 55 ? 2 : 1) : undefined;
  const wildcardTilesCount = id >= 4 && id % 4 === 0 ? 1 : undefined;
  const portalPairsCount =
    id >= 12 && (id % 6 === 0 || id === 40 || id === 50 || id === 65 || id === 75)
      ? 1
      : undefined;

  const rewardCoins = (50 + id * 10) * (boss ? 2 : 1);

  return {
    id,
    name: `Level ${id}: ${getLevelTitle(id)}`,
    gridSize,
    obstacleCount,
    targetTile,
    targetScore,
    movesLimit,
    frozenTilesCount,
    magnetTilesCount,
    doubleScoreTilesCount,
    bombTilesCount,
    wildcardTilesCount,
    portalPairsCount,
    boss,
    rewardCoins,
  };
});

function getLevelTitle(id: number): string {
  const titles = [
    "The Beginning", "Grid Sandbox", "Three's Company", "Prism Awakening", "First Obstacle",
    "Ticking Core", "Spacious Fields", "Quick Steps", "Lava Blocks", "BOSS: Frost Warden",
    "Stone Age", "Portal Rift", "Tight Squeeze", "Frozen Core", "Grid Shift",
    "Pressure Cooker", "Magnetic Field", "Double or Nothing", "Obstacle Course", "BOSS: Obsidian Golem",
    "Ice Slider", "Spacious Valley", "No Left Swipes", "The 1024 Summit", "Stone Wall",
    "Magnet Storm", "Frozen Peak", "Fast Fusion", "Megagrid", "BOSS: Chrono Bomber",
    "Frozen Prison", "Obsidian Path", "Magnet Matrix", "Double Ring", "The Maze",
    "Ice Cap", "Tectonic Plates", "Zero Waste", "Spacious Plains", "BOSS: Vortex Titan",
    "Glacier Slide", "Magnet Mountain", "Gold Rush", "The Core", "Colossus Grid",
    "Absolute Zero", "Magnetic Pole", "Triumphant Ascent", "Final Gates", "BOSS: Prism Sovereign",
    "Astral Gate", "Starlight Bridge", "Solar Drift", "Pocket Singularity", "Meteor Shower",
    "Hyperion Grid", "Cryo Abyss", "Magnetic Horizon", "Chrono Chamber", "BOSS: Nebula Hydra",
    "Warp Corridor", "Titanic Matrix", "Twin Currents", "Micro Reactor", "Wormhole Nexus",
    "Diamond Crucible", "Supernova Field", "Zenith Plateau", "Antimatter Vault", "BOSS: Quantum Core",
    "Eternity Spire", "Celestial Orbit", "Prismatic Storm", "Omega Citadel", "BOSS: Infinity Emperor",
  ];
  return titles[(id - 1) % titles.length];
}
