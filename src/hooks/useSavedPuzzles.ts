import { useState, useEffect, useCallback } from "react";
import { CustomPuzzleConfig } from "../utils/seededRandom";

export interface SavedPuzzleEntry {
  id: string;
  createdAt: string;
  config: CustomPuzzleConfig;
}

const STORAGE_KEY = "puzzle2024-saved-puzzles-v1";

function load(): SavedPuzzleEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {}
  return [];
}

export function useSavedPuzzles() {
  const [savedPuzzles, setSavedPuzzles] = useState<SavedPuzzleEntry[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPuzzles));
    } catch {}
  }, [savedPuzzles]);

  const savePuzzle = useCallback((config: CustomPuzzleConfig) => {
    const entry: SavedPuzzleEntry = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      config,
    };
    setSavedPuzzles((prev) => [entry, ...prev].slice(0, 20));
    return entry;
  }, []);

  const deletePuzzle = useCallback((id: string) => {
    setSavedPuzzles((prev) => prev.filter((p) => p.id !== id));
  }, []);

  return {
    savedPuzzles,
    savePuzzle,
    deletePuzzle,
  };
}
