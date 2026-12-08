import { useState, useEffect, useCallback } from "react";
import { Direction } from "../game/logic";

export interface MatchStatEntry {
  id: string;
  date: string;
  score: number;
  moves: number;
  highestTile: number;
  won: boolean;
  mode: string;
}

export interface PlayerStats {
  totalGames: number;
  totalWins: number;
  totalMoves: number;
  totalMerges: number;
  directionCounts: Record<Direction, number>;
  tileCounts: Record<string, number>;
  recentMatches: MatchStatEntry[];
}

const STORAGE_KEY = "puzzle2024-player-stats-v1";

const DEFAULT_STATS: PlayerStats = {
  totalGames: 0,
  totalWins: 0,
  totalMoves: 0,
  totalMerges: 0,
  directionCounts: { up: 0, down: 0, left: 0, right: 0 },
  tileCounts: {},
  recentMatches: [],
};

function load(): PlayerStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        ...DEFAULT_STATS,
        ...p,
        directionCounts: { ...DEFAULT_STATS.directionCounts, ...(p.directionCounts || {}) },
        tileCounts: p.tileCounts || {},
        recentMatches: Array.isArray(p.recentMatches) ? p.recentMatches : [],
      };
    }
  } catch {}
  return DEFAULT_STATS;
}

export function usePlayerStats() {
  const [stats, setStats] = useState<PlayerStats>(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch {}
  }, [stats]);

  const recordMoveStat = useCallback((dir: Direction, mergesInMove: number) => {
    setStats((prev) => ({
      ...prev,
      totalMoves: prev.totalMoves + 1,
      totalMerges: prev.totalMerges + mergesInMove,
      directionCounts: {
        ...prev.directionCounts,
        [dir]: (prev.directionCounts[dir] || 0) + 1,
      },
    }));
  }, []);

  const recordMatchEnd = useCallback(
    (score: number, moves: number, highestTile: number, won: boolean, mode: string) => {
      if (moves === 0 && score === 0) return;
      setStats((prev) => {
        const key = String(highestTile);
        const entry: MatchStatEntry = {
          id: `${Date.now()}`,
          date: new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" }),
          score,
          moves,
          highestTile,
          won,
          mode,
        };
        return {
          ...prev,
          totalGames: prev.totalGames + 1,
          totalWins: prev.totalWins + (won ? 1 : 0),
          tileCounts: {
            ...prev.tileCounts,
            [key]: (prev.tileCounts[key] || 0) + 1,
          },
          recentMatches: [...prev.recentMatches, entry].slice(-25),
        };
      });
    },
    []
  );

  return {
    stats,
    recordMoveStat,
    recordMatchEnd,
  };
}
