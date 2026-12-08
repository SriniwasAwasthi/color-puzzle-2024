export type SkillNodeId =
  | "vault"
  | "lucky_drops"
  | "bomb_kit"
  | "fever_sustain"
  | "companion_sync"
  | "treasure_hunter";

export interface SkillNodeDef {
  id: SkillNodeId;
  name: string;
  icon: string;
  desc: string;
  maxLevel: number;
  costs: number[];
  effectPerLevel: string;
}

export const SKILL_NODES: SkillNodeDef[] = [
  {
    id: "vault",
    name: "Vault Expansion",
    icon: "⟲",
    desc: "Expands your Undo move history capacity.",
    maxLevel: 3,
    costs: [180, 320, 500],
    effectPerLevel: "+4 Undo steps per level (max 22)",
  },
  {
    id: "lucky_drops",
    name: "Lucky Spawns",
    icon: "🍀",
    desc: "Increases chance to spawn 4-tiles (and rare 8-tiles at Lv 3).",
    maxLevel: 3,
    costs: [220, 380, 620],
    effectPerLevel: "+7% 4-tile chance per level",
  },
  {
    id: "bomb_kit",
    name: "Bomb Defusal Kit",
    icon: "💣",
    desc: "Extends starting fuse time on newly spawned Countdown Bombs.",
    maxLevel: 3,
    costs: [200, 340, 520],
    effectPerLevel: "+1 extra move before detonation per level",
  },
  {
    id: "fever_sustain",
    name: "Fever Sustain",
    icon: "🔥",
    desc: "Extends Fever Mode duration once ignited.",
    maxLevel: 3,
    costs: [240, 420, 650],
    effectPerLevel: "+1 extra Fever turn per level",
  },
  {
    id: "companion_sync",
    name: "Spirit Synergy",
    icon: "🦊",
    desc: "Reduces merges needed to charge your Companion's Ultimate.",
    maxLevel: 3,
    costs: [200, 360, 560],
    effectPerLevel: "-2 merges required per level (20 → 14)",
  },
  {
    id: "treasure_hunter",
    name: "Treasure Hunter",
    icon: "🎁",
    desc: "Boosts coin rewards inside every Mystery Box you open.",
    maxLevel: 3,
    costs: [250, 440, 700],
    effectPerLevel: "+25% Mystery Box coin yield per level",
  },
];

export type SkillLevels = Record<SkillNodeId, number>;

export const DEFAULT_SKILLS: SkillLevels = {
  vault: 0,
  lucky_drops: 0,
  bomb_kit: 0,
  fever_sustain: 0,
  companion_sync: 0,
  treasure_hunter: 0,
};

export interface SkillModifiers {
  undoLimit: number;
  fourTileChance: number;
  eightTileChance: number;
  bombStartTurns: number;
  feverExtraTurns: number;
  companionChargeReq: number;
  mysteryCoinMult: number;
}

export function getSkillModifiers(levels: SkillLevels): SkillModifiers {
  return {
    undoLimit: 10 + (levels.vault || 0) * 4,
    fourTileChance: 0.1 + (levels.lucky_drops || 0) * 0.07,
    eightTileChance: (levels.lucky_drops || 0) >= 3 ? 0.05 : 0,
    bombStartTurns: 6 + (levels.bomb_kit || 0),
    feverExtraTurns: levels.fever_sustain || 0,
    companionChargeReq: Math.max(12, 20 - (levels.companion_sync || 0) * 2),
    mysteryCoinMult: 1 + (levels.treasure_hunter || 0) * 0.25,
  };
}
