import { useState, useCallback } from "react";
import { getDailyDateKey } from "../utils/seededRandom";

export interface DailyRecord {
  date: string;
  completed: boolean;
  won: boolean;
  score: number;
  moves: number;
  highestTile: number;
}

const KEY = "puzzle2024_daily";
const STREAK_KEY = "puzzle2024_daily_streak";

interface StreakData {
  count: number;
  lastDate: string;
}

function loadRecord(): DailyRecord | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const rec = JSON.parse(raw) as DailyRecord;
    return rec.date === getDailyDateKey() ? rec : null;
  } catch {
    return null;
  }
}

function loadStreak(): StreakData {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (raw) {
      const p = JSON.parse(raw) as StreakData;
      return { count: Number(p.count) || 0, lastDate: p.lastDate || "" };
    }
  } catch {}
  return { count: 0, lastDate: "" };
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
}

function saveRecord(rec: DailyRecord) {
  try {
    localStorage.setItem(KEY, JSON.stringify(rec));
  } catch {}
}

export function useDailyChallenge() {
  const [record, setRecord] = useState<DailyRecord | null>(loadRecord);
  const [streakData, setStreakData] = useState<StreakData>(loadStreak);

  const isCompleted = record?.completed ?? false;

  const saveResult = useCallback(
    (score: number, moves: number, highestTile: number, won: boolean) => {
      const today = getDailyDateKey();
      const rec: DailyRecord = {
        date: today,
        completed: true,
        won,
        score,
        moves,
        highestTile,
      };
      saveRecord(rec);
      setRecord(rec);

      setStreakData((prev) => {
        if (prev.lastDate === today) return prev;
        const yesterday = getYesterdayKey();
        const nextCount = prev.lastDate === yesterday ? prev.count + 1 : 1;
        const next: StreakData = { count: nextCount, lastDate: today };
        try {
          localStorage.setItem(STREAK_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    []
  );

  return { record, isCompleted, streak: streakData.count, saveResult };
}
