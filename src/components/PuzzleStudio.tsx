import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { Cell, Grid, createEmptyGrid, makeId } from "../game/logic";
import { CustomPuzzleConfig, encodeCustomPuzzle } from "../utils/seededRandom";
import { Tile } from "./Tile";

interface PuzzleStudioProps {
  onPlayCustom: (config: CustomPuzzleConfig) => void;
  onClose: () => void;
}

type BrushType =
  | "empty"
  | "n2"
  | "n4"
  | "n8"
  | "n16"
  | "n32"
  | "n64"
  | "obstacle"
  | "frozen"
  | "magnet"
  | "double"
  | "bomb"
  | "wildcard"
  | "portal";

const BRUSHES: { id: BrushType; label: string; icon: string }[] = [
  { id: "empty", label: "Erase", icon: "🧹" },
  { id: "n2", label: "2", icon: "2" },
  { id: "n4", label: "4", icon: "4" },
  { id: "n8", label: "8", icon: "8" },
  { id: "n16", label: "16", icon: "16" },
  { id: "n32", label: "32", icon: "32" },
  { id: "n64", label: "64", icon: "64" },
  { id: "obstacle", label: "Rock", icon: "🪨" },
  { id: "frozen", label: "Ice 4", icon: "❄️" },
  { id: "magnet", label: "Mag 4", icon: "🧲" },
  { id: "double", label: "2x 4", icon: "✨" },
  { id: "bomb", label: "Bomb", icon: "💣" },
  { id: "wildcard", label: "Wild", icon: "🦎" },
  { id: "portal", label: "Portal", icon: "🌀" },
];

export function PuzzleStudio({ onPlayCustom, onClose }: PuzzleStudioProps) {
  const { isDark } = useTheme();
  const [title, setTitle] = useState("My Custom Puzzle");
  const [size, setSize] = useState(4);
  const [grid, setGrid] = useState<Grid>(() => createEmptyGrid(4));
  const [targetTile, setTargetTile] = useState(256);
  const [movesLimit, setMovesLimit] = useState<number | undefined>(30);
  const [brush, setBrush] = useState<BrushType>("n2");
  const [portalPoints, setPortalPoints] = useState<{ r: number; c: number }[]>([]);
  const [copied, setCopied] = useState(false);

  const handleSizeChange = (newSize: number) => {
    setSize(newSize);
    setGrid(createEmptyGrid(newSize));
    setPortalPoints([]);
  };

  const paintCell = (r: number, c: number) => {
    if (brush === "portal") {
      setPortalPoints((prev) => {
        const exists = prev.find((p) => p.r === r && p.c === c);
        if (exists) return prev.filter((p) => !(p.r === r && p.c === c));
        const next = [...prev, { r, c }];
        return next.length > 2 ? next.slice(-2) : next;
      });
      return;
    }

    setGrid((prev) => {
      const next = prev.map((row) => [...row]) as Grid;
      let cell: Cell | null = null;
      if (brush === "empty") cell = null;
      else if (brush.startsWith("n")) {
        cell = { value: parseInt(brush.slice(1), 10), id: makeId(), isNew: false, isMerged: false };
      } else if (brush === "obstacle") {
        cell = { value: 0, id: makeId(), isNew: false, isMerged: false, isObstacle: true };
      } else if (brush === "frozen") {
        cell = { value: 4, id: makeId(), isNew: false, isMerged: false, isFrozen: true };
      } else if (brush === "magnet") {
        cell = { value: 4, id: makeId(), isNew: false, isMerged: false, isMagnet: true };
      } else if (brush === "double") {
        cell = { value: 4, id: makeId(), isNew: false, isMerged: false, isDoubleScore: true };
      } else if (brush === "bomb") {
        cell = { value: 4, id: makeId(), isNew: false, isMerged: false, bombTimer: 6 };
      } else if (brush === "wildcard") {
        cell = { value: 2, id: makeId(), isNew: false, isMerged: false, isWildcard: true };
      }
      next[r][c] = cell;
      return next;
    });
  };

  const buildConfig = (): CustomPuzzleConfig => {
    // Ensure at least 2 tiles exist if board is empty
    const hasTile = grid.flat().some((c) => c && !c.isObstacle);
    const finalGrid = grid.map((row) => [...row]) as Grid;
    if (!hasTile) {
      finalGrid[0][0] = { value: 2, id: makeId(), isNew: false, isMerged: false };
      finalGrid[0][1] = { value: 2, id: makeId(), isNew: false, isMerged: false };
    }
    const portals =
      portalPoints.length === 2
        ? [{ a: portalPoints[0], b: portalPoints[1] }]
        : [];
    return {
      title: title.trim() || "Custom Puzzle",
      gridSize: size,
      targetTile,
      movesLimit,
      grid: finalGrid,
      portals,
    };
  };

  const handleCopyShare = async () => {
    const cfg = buildConfig();
    const token = encodeCustomPuzzle(cfg);
    const url = `${window.location.origin}${window.location.pathname}?custom=${encodeURIComponent(token)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {}
  };

  const panelBg = isDark ? "#16152a" : "#ffffff";
  const borderCol = isDark ? "rgba(100,90,180,0.3)" : "rgba(200,195,230,0.8)";
  const textCol = isDark ? "#c4bcff" : "#4a3fa0";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl p-5 flex flex-col gap-3.5 max-h-[92vh] overflow-y-auto"
        style={{ background: panelBg, border: `1.5px solid ${borderCol}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider" style={{ color: textCol }}>
              🛠️ Puzzle Studio
            </h3>
            <p className="text-[11px] opacity-75" style={{ color: isDark ? "#8b82cc" : "#6c63ff" }}>
              Paint tiles, hazards & portals, then play or share!
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
            style={{
              background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
              color: isDark ? "#fff" : "#333",
            }}
          >
            ✕
          </button>
        </div>

        {/* Title & Rules */}
        <div className="grid grid-cols-3 gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Puzzle name"
            className="col-span-3 sm:col-span-1 px-3 py-1.5 rounded-xl text-xs font-bold border bg-transparent"
            style={{ borderColor: borderCol, color: isDark ? "#fff" : "#222" }}
          />
          <select
            value={targetTile}
            onChange={(e) => setTargetTile(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold border bg-transparent"
            style={{ borderColor: borderCol, color: isDark ? "#c4bcff" : "#4a3fa0" }}
          >
            {[64, 128, 256, 512, 1024, 2024].map((t) => (
              <option key={t} value={t} className="text-black">
                Goal: {t}
              </option>
            ))}
          </select>
          <select
            value={movesLimit ?? 0}
            onChange={(e) => {
              const v = Number(e.target.value);
              setMovesLimit(v === 0 ? undefined : v);
            }}
            className="px-2.5 py-1.5 rounded-xl text-xs font-bold border bg-transparent"
            style={{ borderColor: borderCol, color: isDark ? "#c4bcff" : "#4a3fa0" }}
          >
            <option value={0} className="text-black">Moves: ∞</option>
            {[15, 25, 30, 45, 60].map((m) => (
              <option key={m} value={m} className="text-black">
                Limit: {m}
              </option>
            ))}
          </select>
        </div>

        {/* Grid Size */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-black uppercase opacity-70 mr-1" style={{ color: textCol }}>
            Grid:
          </span>
          {[3, 4, 5, 6].map((sz) => (
            <button
              key={sz}
              onClick={() => handleSizeChange(sz)}
              className="px-3 py-1 rounded-lg text-xs font-black"
              style={{
                background: size === sz ? "linear-gradient(135deg, #6C63FF, #EC4899)" : isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)",
                color: size === sz ? "#fff" : textCol,
              }}
            >
              {sz}×{sz}
            </button>
          ))}
        </div>

        {/* Brush Palette */}
        <div className="flex flex-wrap gap-1.5">
          {BRUSHES.map((b) => (
            <button
              key={b.id}
              onClick={() => setBrush(b.id)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-black flex items-center gap-1 border transition-all"
              style={{
                background: brush === b.id ? "rgba(108,99,255,0.22)" : "transparent",
                borderColor: brush === b.id ? "#6C63FF" : borderCol,
                color: isDark ? "#e8e4ff" : "#2d2b55",
              }}
            >
              <span>{b.icon}</span>
              <span>{b.label}</span>
            </button>
          ))}
        </div>

        {/* Interactive Editor Grid */}
        <div
          className="rounded-2xl p-2 mx-auto w-full max-w-[270px]"
          style={{ background: isDark ? "#0f0e22" : "#eceaf6" }}
        >
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const isPortal = portalPoints.some((p) => p.r === r && p.c === c);
                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => paintCell(r, c)}
                    className="aspect-square rounded-lg relative cursor-pointer hover:ring-2 hover:ring-indigo-400 transition-all"
                    style={{ background: isDark ? "rgba(50,44,110,0.35)" : "rgba(180,175,210,0.25)" }}
                  >
                    {isPortal && (
                      <div className="absolute inset-0 flex items-center justify-center text-sm z-20 pointer-events-none">
                        🌀
                      </div>
                    )}
                    {cell && <Tile cell={cell} compact />}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={handleCopyShare}
            className="flex-1 py-2.5 rounded-xl text-xs font-black border transition-all hover:scale-[1.02]"
            style={{
              borderColor: borderCol,
              color: copied ? "#10b981" : textCol,
            }}
          >
            {copied ? "✓ Link Copied!" : "🔗 Copy Share Link"}
          </button>
          <button
            onClick={() => onPlayCustom(buildConfig())}
            className="flex-1 py-2.5 rounded-xl text-xs font-black text-white transition-all hover:scale-[1.02]"
            style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}
          >
            ▶ Play Custom Puzzle
          </button>
        </div>
      </div>
    </div>
  );
}
