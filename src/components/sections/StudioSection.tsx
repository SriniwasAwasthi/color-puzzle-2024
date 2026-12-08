import { useState } from "react";
import { Play, Pencil, Trash2, Save } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { Cell, Grid, createEmptyGrid, makeId } from "../../game/logic";
import { CustomPuzzleConfig } from "../../utils/seededRandom";
import { SavedPuzzleEntry } from "../../hooks/useSavedPuzzles";
import { Tile } from "../Tile";

interface StudioSectionProps {
  savedPuzzles: SavedPuzzleEntry[];
  onSavePuzzle: (config: CustomPuzzleConfig) => void;
  onDeletePuzzle: (id: string) => void;
  onPlayCustom: (config: CustomPuzzleConfig) => void;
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
  | "mystery"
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
  { id: "mystery", label: "Crate", icon: "🎁" },
  { id: "portal", label: "Portal", icon: "🌀" },
];

export function StudioSection({
  savedPuzzles,
  onSavePuzzle,
  onDeletePuzzle,
  onPlayCustom,
}: StudioSectionProps) {
  const { isDark } = useTheme();
  const [title, setTitle] = useState("Neon Gauntlet Lab");
  const [size, setSize] = useState(4);
  const [grid, setGrid] = useState<Grid>(() => createEmptyGrid(4));
  const [targetTile, setTargetTile] = useState(256);
  const [movesLimit, setMovesLimit] = useState<number | undefined>(30);
  const [brush, setBrush] = useState<BrushType>("n2");
  const [portalPoints, setPortalPoints] = useState<{ r: number; c: number }[]>([]);
  const [savedToast, setSavedToast] = useState(false);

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
      } else if (brush === "mystery") {
        cell = { value: 2, id: makeId(), isNew: false, isMerged: false, isMystery: true };
      }
      next[r][c] = cell;
      return next;
    });
  };

  const buildConfig = (): CustomPuzzleConfig => {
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

  const handleSave = () => {
    onSavePuzzle(buildConfig());
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const loadEntry = (entry: SavedPuzzleEntry) => {
    const c = entry.config;
    setTitle(c.title);
    setSize(c.gridSize);
    setGrid(c.grid.map((row) => row.map((cell) => (cell ? { ...cell } : null))));
    setTargetTile(c.targetTile);
    setMovesLimit(c.movesLimit);
    setPortalPoints(c.portals?.[0] ? [c.portals[0].a, c.portals[0].b] : []);
  };

  const cardBg = isDark ? "rgba(26, 25, 48, 0.9)" : "rgba(255, 255, 255, 0.92)";
  const borderCol = isDark ? "rgba(108, 99, 255, 0.28)" : "rgba(200, 195, 230, 0.75)";
  const textAccent = isDark ? "#c4bcff" : "#4a3fa0";
  const textMuted = isDark ? "#7d74a8" : "#8b83b0";

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-4 py-3.5 sm:py-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-16 flex flex-col gap-3.5 sm:gap-6 animate-fade-in">
      <div className="rounded-3xl p-4 sm:p-6 border" style={{ background: cardBg, borderColor: borderCol }}>
        <div className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-emerald-400">
          Level Designer
        </div>
        <h2
          className="text-xl sm:text-3xl font-black tracking-tight mt-0.5"
          style={{
            background: "linear-gradient(135deg, #10b981 0%, #06b6d4 50%, #6C63FF 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Puzzle Studio
        </h2>
        <p className="text-[11px] sm:text-xs mt-0.5 sm:mt-1" style={{ color: textMuted }}>
          Paint custom grids, hazards, bombs, crates & portals—then save to your library or play immediately.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.9fr] gap-4 sm:gap-6 items-start">
        {/* Editor Workspace */}
        <div
          className="rounded-3xl p-3.5 sm:p-5 border flex flex-col gap-3 sm:gap-4"
          style={{ background: cardBg, borderColor: borderCol }}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Puzzle name"
              className="col-span-2 sm:col-span-1 px-3 py-2 rounded-xl text-xs font-bold border bg-transparent"
              style={{ borderColor: borderCol, color: isDark ? "#fff" : "#222" }}
            />
            <select
              value={targetTile}
              onChange={(e) => setTargetTile(Number(e.target.value))}
              className="px-3 py-2 rounded-xl text-xs font-bold border bg-transparent"
              style={{ borderColor: borderCol, color: textAccent }}
            >
              {[64, 128, 256, 512, 1024, 2024, 4096].map((t) => (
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
              className="px-3 py-2 rounded-xl text-xs font-bold border bg-transparent"
              style={{ borderColor: borderCol, color: textAccent }}
            >
              <option value={0} className="text-black">Moves: Unlimited</option>
              {[15, 25, 30, 45, 60, 80].map((m) => (
                <option key={m} value={m} className="text-black">
                  Limit: {m} moves
                </option>
              ))}
            </select>
          </div>

          {/* Size & Clear */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-black uppercase opacity-70 mr-1" style={{ color: textAccent }}>
                Grid:
              </span>
              {[3, 4, 5, 6].map((sz) => (
                <button
                  key={sz}
                  onClick={() => handleSizeChange(sz)}
                  className="px-3 py-1 rounded-lg text-xs font-black transition-all"
                  style={{
                    background:
                      size === sz
                        ? "linear-gradient(135deg, #6C63FF, #EC4899)"
                        : isDark
                          ? "rgba(255,255,255,0.06)"
                          : "rgba(0,0,0,0.05)",
                    color: size === sz ? "#fff" : textAccent,
                  }}
                >
                  {sz}×{sz}
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setGrid(createEmptyGrid(size));
                setPortalPoints([]);
              }}
              className="px-3 py-1 rounded-lg text-xs font-bold border"
              style={{ borderColor: borderCol, color: textMuted }}
            >
              Clear Board
            </button>
          </div>

          {/* Brush Palette */}
          <div className="flex flex-wrap gap-1 sm:gap-1.5">
            {BRUSHES.map((b) => (
              <button
                key={b.id}
                onClick={() => setBrush(b.id)}
                className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl text-[10.5px] sm:text-[11px] font-black flex items-center gap-1 border transition-all active:scale-95"
                style={{
                  background: brush === b.id ? "rgba(108,99,255,0.26)" : "transparent",
                  borderColor: brush === b.id ? "#6C63FF" : borderCol,
                  color: isDark ? "#e8e4ff" : "#2d2b55",
                }}
              >
                {b.icon !== b.label && <span>{b.icon}</span>}
                <span>{b.label}</span>
              </button>
            ))}
          </div>

          {/* Interactive Grid */}
          <div
            className="rounded-2xl p-2.5 sm:p-3 mx-auto w-full max-w-[265px] sm:max-w-[330px]"
            style={{ background: isDark ? "#0f0e22" : "#eceaf6" }}
          >
            <div className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
              {grid.map((row, r) =>
                row.map((cell, c) => {
                  const isPortal = portalPoints.some((p) => p.r === r && p.c === c);
                  return (
                    <button
                      key={`${r}-${c}`}
                      onClick={() => paintCell(r, c)}
                      className="aspect-square rounded-xl relative cursor-pointer hover:ring-2 hover:ring-indigo-400 transition-all"
                      style={{
                        background: isDark ? "rgba(50,44,110,0.35)" : "rgba(180,175,210,0.25)",
                      }}
                    >
                      {isPortal && (
                        <div className="absolute inset-0 flex items-center justify-center text-base z-20 pointer-events-none">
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

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleSave}
              className="py-2.5 rounded-xl text-xs font-black border transition-all hover:scale-[1.02] flex items-center justify-center gap-1.5"
              style={{
                borderColor: "rgba(16,185,129,0.4)",
                color: savedToast ? "#10b981" : textAccent,
                background: isDark ? "rgba(16,185,129,0.12)" : "rgba(16,185,129,0.08)",
              }}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{savedToast ? "Saved!" : "Save Level"}</span>
            </button>
            <button
              onClick={() => onPlayCustom(buildConfig())}
              className="py-2.5 rounded-xl text-xs font-black text-white transition-all hover:scale-[1.02] flex items-center justify-center gap-1.5"
              style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Play Now</span>
            </button>
          </div>
        </div>

        {/* Saved Puzzles Library */}
        <div
          className="rounded-3xl p-5 border flex flex-col gap-3.5"
          style={{ background: cardBg, borderColor: borderCol }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider" style={{ color: textAccent }}>
              📚 Saved Levels ({savedPuzzles.length})
            </h3>
          </div>

          {savedPuzzles.length === 0 ? (
            <div className="py-12 text-center text-xs opacity-65" style={{ color: textMuted }}>
              No saved custom levels yet. Design a board on the left and click <strong>💾 Save Level</strong>!
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 max-h-[460px] overflow-y-auto pr-1">
              {savedPuzzles.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3.5 rounded-2xl border flex flex-col gap-2"
                  style={{
                    background: isDark ? "rgba(15,14,34,0.75)" : "#fbfbfe",
                    borderColor: borderCol,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-black truncate" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                        {entry.config.title}
                      </div>
                      <div className="text-[10px]" style={{ color: textMuted }}>
                        {entry.config.gridSize}×{entry.config.gridSize} · Goal {entry.config.targetTile}
                        {entry.config.movesLimit ? ` · ${entry.config.movesLimit} moves` : ""} · {entry.createdAt}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1.5 items-center">
                    <button
                      onClick={() => onPlayCustom(entry.config)}
                      className="flex-1 py-1.5 px-3 rounded-lg text-[11px] font-black text-white flex items-center justify-center gap-1.5"
                      style={{ background: "linear-gradient(135deg, #10b981, #059669)" }}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Play</span>
                    </button>
                    <button
                      onClick={() => loadEntry(entry)}
                      title="Edit level"
                      className="h-8 px-2.5 rounded-lg text-[11px] font-bold border flex items-center justify-center gap-1"
                      style={{ borderColor: borderCol, color: textAccent }}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => onDeletePuzzle(entry.id)}
                      title="Delete saved level"
                      className="w-8 h-8 rounded-lg text-red-400 border border-red-500/35 hover:bg-red-500/15 flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
