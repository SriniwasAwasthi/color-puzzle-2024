import { useState, useEffect, useCallback } from "react";
import { COMPANIONS, CompanionId } from "../game/companions";

const STORAGE_KEY = "puzzle2024-companions-v1";

interface CompanionStorage {
  unlocked: CompanionId[];
  active: CompanionId;
}

function load(): CompanionStorage {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        unlocked: Array.isArray(parsed.unlocked) ? parsed.unlocked : ["fox"],
        active: parsed.active || "fox",
      };
    }
  } catch {}
  return { unlocked: ["fox"], active: "fox" };
}

export function useCompanions(coins: number, spendCoins: (amt: number) => boolean) {
  const [state, setState] = useState<CompanionStorage>(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const buyOrEquip = useCallback(
    (id: CompanionId): boolean => {
      if (state.unlocked.includes(id)) {
        setState((s) => ({ ...s, active: id }));
        return true;
      }
      const def = COMPANIONS.find((c) => c.id === id);
      if (!def || coins < def.price) return false;
      if (!spendCoins(def.price)) return false;
      setState((s) => ({
        unlocked: [...s.unlocked, id],
        active: id,
      }));
      return true;
    },
    [state.unlocked, coins, spendCoins]
  );

  const activeCompanion =
    COMPANIONS.find((c) => c.id === state.active) ?? COMPANIONS[0];

  return {
    companions: COMPANIONS,
    unlockedCompanions: state.unlocked,
    activeCompanion,
    buyOrEquip,
  };
}
