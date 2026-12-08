import { TileSkinId, ParticleThemeId, TILE_SKINS, PARTICLE_THEMES } from "./cosmetics";

export type MysteryBoxTier = "daily" | "achievement" | "match" | "boss" | "gauntlet";

export interface MysteryBoxItem {
  id: string;
  tier: MysteryBoxTier;
  title: string;
  subtitle: string;
  icon: string;
  createdAt: string;
}

export interface MysteryBoxReward {
  rarity: "Common" | "Rare" | "Epic" | "Mythic";
  coins: number;
  powerups: { hammer?: number; swapper?: number; thaw?: number };
  unlockedSkin?: TileSkinId;
  unlockedParticle?: ParticleThemeId;
  summary: string;
}

export function rollMysteryBoxReward(
  tier: MysteryBoxTier,
  coinMult: number = 1,
  unlockedSkins: TileSkinId[] = ["classic"],
  unlockedParticles: ParticleThemeId[] = ["standard"]
): MysteryBoxReward {
  const roll = Math.random();
  let rarity: MysteryBoxReward["rarity"] = "Common";

  if (tier === "boss" || tier === "gauntlet") {
    rarity = roll < 0.2 ? "Mythic" : roll < 0.65 ? "Epic" : "Rare";
  } else if (tier === "achievement") {
    rarity = roll < 0.12 ? "Mythic" : roll < 0.45 ? "Epic" : roll < 0.85 ? "Rare" : "Common";
  } else if (tier === "daily") {
    rarity = roll < 0.08 ? "Mythic" : roll < 0.35 ? "Epic" : roll < 0.72 ? "Rare" : "Common";
  } else {
    rarity = roll < 0.05 ? "Mythic" : roll < 0.22 ? "Epic" : roll < 0.55 ? "Rare" : "Common";
  }

  const baseCoins =
    rarity === "Mythic"
      ? 350
      : rarity === "Epic"
        ? 190
        : rarity === "Rare"
          ? 110
          : 65;
  const coins = Math.round(baseCoins * coinMult);

  const powerups: MysteryBoxReward["powerups"] = {};
  if (rarity === "Rare") {
    const pick = Math.random();
    if (pick < 0.34) powerups.hammer = 1;
    else if (pick < 0.67) powerups.swapper = 1;
    else powerups.thaw = 1;
  } else if (rarity === "Epic") {
    powerups.hammer = 1;
    powerups.swapper = 1;
  } else if (rarity === "Mythic") {
    powerups.hammer = 2;
    powerups.swapper = 1;
    powerups.thaw = 2;
  }

  let unlockedSkin: TileSkinId | undefined;
  let unlockedParticle: ParticleThemeId | undefined;

  if (rarity === "Mythic" || (rarity === "Epic" && Math.random() < 0.4)) {
    const lockedSkins = TILE_SKINS.filter((s) => !unlockedSkins.includes(s.id));
    const lockedFx = PARTICLE_THEMES.filter((p) => !unlockedParticles.includes(p.id));
    if (lockedSkins.length > 0 && (lockedFx.length === 0 || Math.random() < 0.5)) {
      unlockedSkin = lockedSkins[Math.floor(Math.random() * lockedSkins.length)].id;
    } else if (lockedFx.length > 0) {
      unlockedParticle = lockedFx[Math.floor(Math.random() * lockedFx.length)].id;
    }
  }

  const parts: string[] = [`+${coins} 🪙`];
  if (powerups.hammer) parts.push(`+${powerups.hammer} 🔨`);
  if (powerups.swapper) parts.push(`+${powerups.swapper} 🧲`);
  if (powerups.thaw) parts.push(`+${powerups.thaw} 🔥`);
  if (unlockedSkin) parts.push(`Skin: ${unlockedSkin}`);
  if (unlockedParticle) parts.push(`FX: ${unlockedParticle}`);

  return {
    rarity,
    coins,
    powerups,
    unlockedSkin,
    unlockedParticle,
    summary: parts.join(" · "),
  };
}
