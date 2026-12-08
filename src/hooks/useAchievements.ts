import { useState, useCallback, useEffect } from "react";
import {
  ACHIEVEMENTS,
  AchievementDef,
  AchievementProgress,
  loadAchievementProgress,
  saveAchievementProgress,
} from "../game/achievements";

export function useAchievements(
  addCoins: (amount: number) => void,
  onUnlockSound?: () => void
) {
  const [data, setData] = useState<AchievementProgress>(loadAchievementProgress);
  const [recentUnlock, setRecentUnlock] = useState<AchievementDef | null>(null);

  useEffect(() => {
    saveAchievementProgress(data);
  }, [data]);

  const reportProgress = useCallback(
    (id: string, value: number = 1, mode: "increment" | "set" = "increment") => {
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (!def) return;

      setData((prev) => {
        if (prev.unlockedAt[id]) return prev;

        const current = prev.progress[id] ?? 0;
        const nextVal = mode === "set" ? Math.max(current, value) : current + value;
        const clamped = Math.min(def.target, nextVal);

        const nextProgress = { ...prev.progress, [id]: clamped };
        const nextUnlocked = { ...prev.unlockedAt };

        if (clamped >= def.target && !nextUnlocked[id]) {
          nextUnlocked[id] = new Date().toISOString();
          setTimeout(() => {
            addCoins(def.rewardCoins);
            onUnlockSound?.();
            setRecentUnlock(def);
          }, 0);
        }

        return { progress: nextProgress, unlockedAt: nextUnlocked };
      });
    },
    [addCoins, onUnlockSound]
  );

  useEffect(() => {
    if (!recentUnlock) return;
    const t = setTimeout(() => setRecentUnlock(null), 4200);
    return () => clearTimeout(t);
  }, [recentUnlock]);

  const unlockedCount = Object.keys(data.unlockedAt).length;

  return {
    achievements: ACHIEVEMENTS,
    progress: data.progress,
    unlockedAt: data.unlockedAt,
    unlockedCount,
    totalCount: ACHIEVEMENTS.length,
    recentUnlock,
    dismissToast: () => setRecentUnlock(null),
    reportProgress,
  };
}
