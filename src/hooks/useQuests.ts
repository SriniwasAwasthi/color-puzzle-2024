import { useState, useEffect, useCallback } from "react";
import { getDailyDateKey, makeRng } from "../utils/seededRandom";

export type QuestTier = "easy" | "medium" | "hard";
export type QuestType = "score" | "moves" | "tile" | "merges" | "streak" | "cascade";

export interface Quest {
  id: string;
  tier: QuestTier;
  text: string;
  type: QuestType;
  target: number;
  current: number;
  reward: number;
  completed: boolean;
  claimed: boolean;
}

type QuestTemplate = Omit<Quest, "current" | "completed" | "claimed">;

const EASY_QUESTS: QuestTemplate[] = [
  { id: "e-score-800", tier: "easy", text: "Reach a score of 800 in a single game", type: "score", target: 800, reward: 80 },
  { id: "e-moves-45", tier: "easy", text: "Make 45 moves in a single game", type: "moves", target: 45, reward: 75 },
  { id: "e-tile-128", tier: "easy", text: "Create the 128 tile", type: "tile", target: 128, reward: 90 },
  { id: "e-merges-25", tier: "easy", text: "Complete 25 tile merges today", type: "merges", target: 25, reward: 85 },
  { id: "e-streak-3", tier: "easy", text: "Land a 3-turn merge streak", type: "streak", target: 3, reward: 90 },
  { id: "e-cascade-2", tier: "easy", text: "Trigger 2 merges in a single swipe", type: "cascade", target: 2, reward: 80 },
];

const MEDIUM_QUESTS: QuestTemplate[] = [
  { id: "m-score-2000", tier: "medium", text: "Reach a score of 2,000 in a single game", type: "score", target: 2000, reward: 140 },
  { id: "m-moves-100", tier: "medium", text: "Make 100 moves in a single game", type: "moves", target: 100, reward: 130 },
  { id: "m-tile-256", tier: "medium", text: "Forge the 256 tile", type: "tile", target: 256, reward: 150 },
  { id: "m-merges-60", tier: "medium", text: "Complete 60 tile merges today", type: "merges", target: 60, reward: 145 },
  { id: "m-streak-4", tier: "medium", text: "Reach a 4-turn merge streak", type: "streak", target: 4, reward: 140 },
  { id: "m-cascade-3", tier: "medium", text: "Trigger 3 merges in a single swipe", type: "cascade", target: 3, reward: 160 },
];

const HARD_QUESTS: QuestTemplate[] = [
  { id: "h-score-4500", tier: "hard", text: "Reach a score of 4,500 in a single game", type: "score", target: 4500, reward: 240 },
  { id: "h-moves-160", tier: "hard", text: "Make 160 moves in a single game", type: "moves", target: 160, reward: 210 },
  { id: "h-tile-512", tier: "hard", text: "Construct the 512 tile", type: "tile", target: 512, reward: 250 },
  { id: "h-tile-1024", tier: "hard", text: "Construct the 1024 tile", type: "tile", target: 1024, reward: 320 },
  { id: "h-merges-110", tier: "hard", text: "Complete 110 tile merges today", type: "merges", target: 110, reward: 230 },
  { id: "h-streak-5", tier: "hard", text: "Ignite Fever Mode (5-turn merge streak)", type: "streak", target: 5, reward: 250 },
];

const STORAGE_KEY = "puzzle2024-daily-quests-v2";
export const ALL_CLEAR_BONUS = 150;

interface DailyQuestsState {
  dateKey: string;
  quests: Quest[];
  bonusClaimed: boolean;
}

function generateDailyQuests(dateKey: string): DailyQuestsState {
  const seed = parseInt(dateKey, 10) || 20240101;
  const rng = makeRng(seed + 77);
  const easy = EASY_QUESTS[Math.floor(rng() * EASY_QUESTS.length)];
  const medium = MEDIUM_QUESTS[Math.floor(rng() * MEDIUM_QUESTS.length)];
  const hard = HARD_QUESTS[Math.floor(rng() * HARD_QUESTS.length)];

  const quests: Quest[] = [easy, medium, hard].map((q) => ({
    ...q,
    current: 0,
    completed: false,
    claimed: false,
  }));

  return { dateKey, quests, bonusClaimed: false };
}

export function useQuests(
  score: number,
  moves: number,
  highestTile: number,
  totalMerges: number,
  comboStreak: number,
  maxMultiMerge: number,
  addCoins: (amount: number) => void
) {
  const [state, setState] = useState<DailyQuestsState>(() => {
    const dateKey = getDailyDateKey();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DailyQuestsState;
        if (parsed && parsed.dateKey === dateKey && Array.isArray(parsed.quests) && parsed.quests.length === 3) {
          return parsed;
        }
      }
    } catch {}
    const fresh = generateDailyQuests(dateKey);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {}
    return fresh;
  });

  // Persist changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  // Sync live game metrics against all 3 quests
  useEffect(() => {
    setState((prev) => {
      let changed = false;
      const nextQuests = prev.quests.map((q) => {
        if (q.claimed) return q;

        let metric = q.current;
        if (q.type === "score") metric = Math.max(q.current, score);
        else if (q.type === "moves") metric = Math.max(q.current, moves);
        else if (q.type === "tile") metric = Math.max(q.current, highestTile);
        else if (q.type === "merges") metric = Math.max(q.current, totalMerges);
        else if (q.type === "streak") metric = Math.max(q.current, comboStreak);
        else if (q.type === "cascade") metric = Math.max(q.current, maxMultiMerge);

        const nextCur = Math.min(q.target, metric);
        const nextComp = metric >= q.target;

        if (nextCur !== q.current || nextComp !== q.completed) {
          changed = true;
          return { ...q, current: nextCur, completed: nextComp };
        }
        return q;
      });

      return changed ? { ...prev, quests: nextQuests } : prev;
    });
  }, [score, moves, highestTile, totalMerges, comboStreak, maxMultiMerge]);

  const claimReward = useCallback(
    (questId: string) => {
      setState((prev) => {
        const target = prev.quests.find((q) => q.id === questId);
        if (!target || !target.completed || target.claimed) return prev;
        setTimeout(() => addCoins(target.reward), 0);
        return {
          ...prev,
          quests: prev.quests.map((q) =>
            q.id === questId ? { ...q, claimed: true } : q
          ),
        };
      });
    },
    [addCoins]
  );

  const allCompleted = state.quests.every((q) => q.completed);
  const allClaimed = state.quests.every((q) => q.claimed);

  const claimAllBonus = useCallback(() => {
    setState((prev) => {
      if (prev.bonusClaimed || !prev.quests.every((q) => q.claimed)) return prev;
      setTimeout(() => addCoins(ALL_CLEAR_BONUS), 0);
      return { ...prev, bonusClaimed: true };
    });
  }, [addCoins]);

  const rerollQuests = useCallback(() => {
    const dateKey = getDailyDateKey();
    const seedOffset = Date.now() % 10000;
    const rng = makeRng((parseInt(dateKey, 10) || 20240101) + seedOffset);
    setState((prev) => {
      const pools = { easy: EASY_QUESTS, medium: MEDIUM_QUESTS, hard: HARD_QUESTS };
      const nextQuests = prev.quests.map((q) => {
        if (q.completed || q.claimed) return q;
        const pool = pools[q.tier].filter((t) => t.id !== q.id);
        const pick = pool[Math.floor(rng() * pool.length)] ?? pools[q.tier][0];
        return { ...pick, current: 0, completed: false, claimed: false };
      });
      return { ...prev, quests: nextQuests };
    });
  }, []);

  return {
    quests: state.quests,
    bonusClaimed: state.bonusClaimed,
    allCompleted,
    allClaimed,
    claimReward,
    claimAllBonus,
    rerollQuests,
  };
}
