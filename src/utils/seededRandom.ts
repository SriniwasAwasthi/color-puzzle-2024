import { Direction, Grid } from "../game/logic";

/** mulberry32 — fast, good quality 32-bit PRNG */
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** "YYYYMMDD" string for today in local time */
export function getDailyDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

/** Numeric seed derived from today's date */
export function getDailySeed(): number {
  return parseInt(getDailyDateKey(), 10);
}

/** "YYYY-Www" string for current ISO week in local time */
export function getWeekKey(): string {
  const now = new Date();
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export function getWeeklySeed(): number {
  const key = getWeekKey();
  return key.split("").reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 2024);
}

const PUBLIC_URL_KEY = "puzzle2024-public-url";

export function getShareBaseUrl(): string {
  try {
    const custom = localStorage.getItem(PUBLIC_URL_KEY)?.trim();
    if (custom) return custom.replace(/\/+$/, "");
  } catch {}
  const envUrl = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_PUBLIC_URL;
  if (envUrl) return envUrl.replace(/\/+$/, "");
  return `${window.location.origin}${window.location.pathname}`.replace(/\/+$/, "");
}

export function setShareBaseUrl(url: string): void {
  try {
    const trimmed = url.trim().replace(/\/+$/, "");
    if (trimmed) localStorage.setItem(PUBLIC_URL_KEY, trimmed);
    else localStorage.removeItem(PUBLIC_URL_KEY);
  } catch {}
}

/** Returns a seeded RNG function for the given seed */
export function makeRng(seed: number): () => number {
  return mulberry32(seed);
}

/** Deterministic per-step RNG for move N so undo/ghosts remain reproducible */
export function makeStepRng(baseSeed: number, step: number): () => number {
  const mixed = (baseSeed ^ Math.imul(step + 1, 0x9e3779b1)) >>> 0;
  return mulberry32(mixed);
}

export interface GhostRecording {
  seed: number;
  playerName: string;
  moves: Direction[];
  scores: number[];
  timesMs: number[];
  finalScore: number;
  highestTile: number;
  won: boolean;
}

const DIR_TO_CHAR: Record<Direction, string> = { up: "U", down: "D", left: "L", right: "R" };
const CHAR_TO_DIR: Record<string, Direction> = { U: "up", D: "down", L: "left", R: "right" };

export function encodeGhostRecording(rec: GhostRecording): string {
  const compact = {
    s: rec.seed,
    n: rec.playerName.slice(0, 16),
    m: rec.moves.map((d) => DIR_TO_CHAR[d]).join(""),
    sc: rec.scores,
    t: rec.timesMs,
    f: rec.finalScore,
    h: rec.highestTile,
    w: rec.won ? 1 : 0,
  };
  const json = JSON.stringify(compact);
  return btoa(unescape(encodeURIComponent(json)));
}

export function decodeGhostRecording(token: string): GhostRecording | null {
  try {
    const json = decodeURIComponent(escape(atob(token)));
    const c = JSON.parse(json);
    if (typeof c.s !== "number" || typeof c.m !== "string") return null;
    const moves: Direction[] = c.m
      .split("")
      .map((ch: string) => CHAR_TO_DIR[ch])
      .filter(Boolean);
    return {
      seed: c.s,
      playerName: c.n || "Rival Ghost",
      moves,
      scores: Array.isArray(c.sc) ? c.sc : [],
      timesMs: Array.isArray(c.t) ? c.t : [],
      finalScore: Number(c.f) || 0,
      highestTile: Number(c.h) || 0,
      won: Boolean(c.w),
    };
  } catch {
    return null;
  }
}

export interface CustomPuzzleConfig {
  title: string;
  gridSize: number;
  targetTile: number;
  movesLimit?: number;
  grid: Grid;
  portals: { a: { r: number; c: number }; b: { r: number; c: number } }[];
}

export function encodeCustomPuzzle(cfg: CustomPuzzleConfig): string {
  const json = JSON.stringify(cfg);
  return btoa(unescape(encodeURIComponent(json)));
}

export function decodeCustomPuzzle(token: string): CustomPuzzleConfig | null {
  try {
    const json = decodeURIComponent(escape(atob(token)));
    const parsed = JSON.parse(json);
    if (!parsed || !Array.isArray(parsed.grid)) return null;
    return parsed as CustomPuzzleConfig;
  } catch {
    return null;
  }
}
