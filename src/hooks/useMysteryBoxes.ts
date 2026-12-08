import { useState, useEffect, useCallback } from "react";
import { getDailyDateKey } from "../utils/seededRandom";
import {
  MysteryBoxItem,
  MysteryBoxReward,
  MysteryBoxTier,
  rollMysteryBoxReward,
} from "../game/mysteryBox";
import { TileSkinId, ParticleThemeId } from "../game/cosmetics";

const STORAGE_KEY = "puzzle2024-mystery-boxes-v1";

interface BoxStorage {
  dailyClaimedDate: string;
  queue: MysteryBoxItem[];
  totalOpened: number;
}

function load(): BoxStorage {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        dailyClaimedDate: p.dailyClaimedDate || "",
        queue: Array.isArray(p.queue) ? p.queue : [],
        totalOpened: Number(p.totalOpened) || 0,
      };
    }
  } catch {}
  return { dailyClaimedDate: "", queue: [], totalOpened: 0 };
}

export function useMysteryBoxes(
  coinMult: number,
  unlockedSkins: TileSkinId[],
  unlockedParticles: ParticleThemeId[],
  onGrantReward: (reward: MysteryBoxReward) => void
) {
  const [state, setState] = useState<BoxStorage>(load);
  const [lastReward, setLastReward] = useState<{
    box: MysteryBoxItem;
    reward: MysteryBoxReward;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const today = getDailyDateKey();
  const isDailyBoxReady = state.dailyClaimedDate !== today;

  const grantBox = useCallback(
    (tier: MysteryBoxTier, title: string, subtitle: string) => {
      const icon =
        tier === "boss"
          ? "👑"
          : tier === "achievement"
            ? "🎖️"
            : tier === "gauntlet"
              ? "🏟️"
              : tier === "daily"
                ? "🎁"
                : "📦";
      const item: MysteryBoxItem = {
        id: `box-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        tier,
        title,
        subtitle,
        icon,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        queue: [...prev.queue, item].slice(-12),
      }));
    },
    []
  );

  const openDailyBox = useCallback(() => {
    const curDate = getDailyDateKey();
    if (state.dailyClaimedDate === curDate) return;
    const box: MysteryBoxItem = {
      id: `daily-${curDate}`,
      tier: "daily",
      title: "Daily Mystery Box",
      subtitle: "Free 24-hour surprise crate!",
      icon: "🎁",
      createdAt: new Date().toISOString(),
    };
    const reward = rollMysteryBoxReward(
      "daily",
      coinMult,
      unlockedSkins,
      unlockedParticles
    );
    setState((prev) => ({
      ...prev,
      dailyClaimedDate: curDate,
      totalOpened: prev.totalOpened + 1,
    }));
    onGrantReward(reward);
    setLastReward({ box, reward });
  }, [state.dailyClaimedDate, coinMult, unlockedSkins, unlockedParticles, onGrantReward]);

  const openQueuedBox = useCallback(
    (boxId: string) => {
      const target = state.queue.find((b) => b.id === boxId);
      if (!target) return;
      const reward = rollMysteryBoxReward(
        target.tier,
        coinMult,
        unlockedSkins,
        unlockedParticles
      );
      setState((prev) => ({
        ...prev,
        queue: prev.queue.filter((b) => b.id !== boxId),
        totalOpened: prev.totalOpened + 1,
      }));
      onGrantReward(reward);
      setLastReward({ box: target, reward });
    },
    [state.queue, coinMult, unlockedSkins, unlockedParticles, onGrantReward]
  );

  const openAllQueuedBoxes = useCallback(() => {
    if (state.queue.length === 0) return;

    const currentSkins = [...unlockedSkins];
    const currentParticles = [...unlockedParticles];
    let totalCoins = 0;
    let totalHammer = 0;
    let totalSwapper = 0;
    let totalThaw = 0;
    let bestRarity: MysteryBoxReward["rarity"] = "Common";
    const rarityRank = { Common: 0, Rare: 1, Epic: 2, Mythic: 3 };
    const newSkins: TileSkinId[] = [];
    const newParticles: ParticleThemeId[] = [];

    for (const box of state.queue) {
      const r = rollMysteryBoxReward(box.tier, coinMult, currentSkins, currentParticles);
      totalCoins += r.coins;
      totalHammer += r.powerups.hammer || 0;
      totalSwapper += r.powerups.swapper || 0;
      totalThaw += r.powerups.thaw || 0;
      if (rarityRank[r.rarity] > rarityRank[bestRarity]) {
        bestRarity = r.rarity;
      }
      if (r.unlockedSkin && !currentSkins.includes(r.unlockedSkin)) {
        currentSkins.push(r.unlockedSkin);
        newSkins.push(r.unlockedSkin);
      }
      if (r.unlockedParticle && !currentParticles.includes(r.unlockedParticle)) {
        currentParticles.push(r.unlockedParticle);
        newParticles.push(r.unlockedParticle);
      }
    }

    const parts: string[] = [`+${totalCoins} 🪙`];
    if (totalHammer) parts.push(`+${totalHammer} 🔨`);
    if (totalSwapper) parts.push(`+${totalSwapper} 🧲`);
    if (totalThaw) parts.push(`+${totalThaw} 🔥`);
    if (newSkins.length) parts.push(`Skins: ${newSkins.join(", ")}`);
    if (newParticles.length) parts.push(`FX: ${newParticles.join(", ")}`);

    const count = state.queue.length;
    const summaryBox: MysteryBoxItem = {
      id: `batch-${Date.now()}`,
      tier: "achievement",
      title: `Opened ${count} Mystery Boxes!`,
      subtitle: "Batch Vault Loot",
      icon: "🎁",
      createdAt: new Date().toISOString(),
    };
    const combinedReward: MysteryBoxReward = {
      rarity: bestRarity,
      coins: totalCoins,
      powerups: { hammer: totalHammer, swapper: totalSwapper, thaw: totalThaw },
      unlockedSkin: newSkins[0],
      unlockedParticle: newParticles[0],
      summary: `${count} Boxes → ${parts.join(" · ")}`,
    };

    setState((prev) => ({
      ...prev,
      queue: [],
      totalOpened: prev.totalOpened + count,
    }));

    // Grant combined coins & tools + all newly unlocked cosmetics
    onGrantReward({
      ...combinedReward,
      unlockedSkin: undefined,
      unlockedParticle: undefined,
    });
    for (const sk of newSkins) {
      onGrantReward({ rarity: bestRarity, coins: 0, powerups: {}, unlockedSkin: sk, summary: "" });
    }
    for (const pt of newParticles) {
      onGrantReward({ rarity: bestRarity, coins: 0, powerups: {}, unlockedParticle: pt, summary: "" });
    }

    setLastReward({ box: summaryBox, reward: combinedReward });
  }, [state.queue, coinMult, unlockedSkins, unlockedParticles, onGrantReward]);

  return {
    isDailyBoxReady,
    queuedBoxes: state.queue,
    totalOpened: state.totalOpened,
    badgeCount: state.queue.length + (isDailyBoxReady ? 1 : 0),
    lastReward,
    clearLastReward: () => setLastReward(null),
    grantBox,
    openDailyBox,
    openQueuedBox,
    openAllQueuedBoxes,
  };
}
