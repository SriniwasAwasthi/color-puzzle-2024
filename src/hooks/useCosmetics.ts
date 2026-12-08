import { useState, useEffect, useCallback } from "react";
import {
  TileSkinId,
  ParticleThemeId,
  TILE_SKINS,
  PARTICLE_THEMES,
} from "../game/cosmetics";

const STORAGE_KEY = "puzzle2024-cosmetics-v1";

interface CosmeticsState {
  unlockedSkins: TileSkinId[];
  activeSkin: TileSkinId;
  unlockedParticles: ParticleThemeId[];
  activeParticle: ParticleThemeId;
}

const DEFAULT_STATE: CosmeticsState = {
  unlockedSkins: ["classic"],
  activeSkin: "classic",
  unlockedParticles: ["standard"],
  activeParticle: "standard",
};

function loadCosmetics(): CosmeticsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        unlockedSkins: Array.isArray(parsed.unlockedSkins) ? parsed.unlockedSkins : ["classic"],
        activeSkin: parsed.activeSkin || "classic",
        unlockedParticles: Array.isArray(parsed.unlockedParticles) ? parsed.unlockedParticles : ["standard"],
        activeParticle: parsed.activeParticle || "standard",
      };
    }
  } catch {}
  return DEFAULT_STATE;
}

export function useCosmetics(
  coins: number,
  spendCoins: (amount: number) => boolean
) {
  const [state, setState] = useState<CosmeticsState>(loadCosmetics);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const buyOrEquipSkin = useCallback(
    (id: TileSkinId): boolean => {
      if (state.unlockedSkins.includes(id)) {
        setState((s) => ({ ...s, activeSkin: id }));
        return true;
      }
      const def = TILE_SKINS.find((sk) => sk.id === id);
      if (!def || coins < def.price) return false;
      if (!spendCoins(def.price)) return false;
      setState((s) => ({
        ...s,
        unlockedSkins: [...s.unlockedSkins, id],
        activeSkin: id,
      }));
      return true;
    },
    [state.unlockedSkins, coins, spendCoins]
  );

  const buyOrEquipParticle = useCallback(
    (id: ParticleThemeId): boolean => {
      if (state.unlockedParticles.includes(id)) {
        setState((s) => ({ ...s, activeParticle: id }));
        return true;
      }
      const def = PARTICLE_THEMES.find((pt) => pt.id === id);
      if (!def || coins < def.price) return false;
      if (!spendCoins(def.price)) return false;
      setState((s) => ({
        ...s,
        unlockedParticles: [...s.unlockedParticles, id],
        activeParticle: id,
      }));
      return true;
    },
    [state.unlockedParticles, coins, spendCoins]
  );

  const totalUnlockedCosmetics =
    state.unlockedSkins.filter((s) => s !== "classic").length +
    state.unlockedParticles.filter((p) => p !== "standard").length;

  return {
    activeSkin: state.activeSkin,
    unlockedSkins: state.unlockedSkins,
    activeParticle: state.activeParticle,
    unlockedParticles: state.unlockedParticles,
    buyOrEquipSkin,
    buyOrEquipParticle,
    totalUnlockedCosmetics,
  };
}
