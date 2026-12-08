import { useEffect, useRef, useState } from "react";
import { ConveyorCell, Direction, Grid, MergeTrail, PortalPair } from "../game/logic";
import { TileSkinId, ParticleThemeId } from "../game/cosmetics";
import { MergeBurstEvent } from "../hooks/useGame";
import { Tile } from "./Tile";
import { MergeParticles } from "./MergeParticles";
import { useSwipe } from "../hooks/useSwipe";
import { useTheme } from "../context/ThemeContext";

interface BoardProps {
  grid: Grid;
  portals?: PortalPair[];
  conveyors?: ConveyorCell[];
  mergeTrails?: MergeTrail[];
  mergeBurst?: MergeBurstEvent | null;
  activeChordCols?: { id: number; cols: number[] };
  telegraphedCells?: { r: number; c: number }[];
  weakPointCell?: { r: number; c: number } | null;
  onMove: (dir: Direction) => void;
  shaking: boolean;
  active: boolean;
  feverActive?: boolean;
  hintDirection?: Direction | null;
  skin?: TileSkinId;
  particleTheme?: ParticleThemeId;
  getAudioEnergy?: () => number;
  onCellClick?: (r: number, c: number) => void;
  activePowerUp?: "hammer" | "swapper" | null;
  selectedCell?: { r: number; c: number } | null;
}

const ARROW_BY_DIR: Record<Direction, string> = {
  up: "⬆️",
  down: "⬇️",
  left: "⬅️",
  right: "➡️",
};

export function Board({
  grid,
  portals = [],
  conveyors = [],
  mergeBurst = null,
  activeChordCols = { id: 0, cols: [] },
  telegraphedCells = [],
  weakPointCell = null,
  onMove,
  shaking,
  active,
  feverActive = false,
  hintDirection = null,
  skin = "classic",
  particleTheme = "standard",
  getAudioEnergy,
  onCellClick,
  activePowerUp,
  selectedCell,
}: BoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const { isDark } = useTheme();
  useSwipe(boardRef, onMove, active && !activePowerUp);

  const size = grid.length;
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [flashCols, setFlashCols] = useState<number[]>([]);

  // Audio-reactive ambient glow without React re-render overhead
  useEffect(() => {
    if (!getAudioEnergy) return;
    let raf = 0;
    const loop = () => {
      const energy = getAudioEnergy();
      if (frameRef.current) {
        const spread = Math.round(14 + energy * 34);
        const alpha = (0.14 + energy * 0.35).toFixed(2);
        frameRef.current.style.setProperty(
          "--audio-glow",
          `0 0 ${spread}px rgba(108, 99, 255, ${alpha})`
        );
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [getAudioEnergy]);

  // Column chord shockwave flash
  useEffect(() => {
    if (!activeChordCols.cols.length) return;
    setFlashCols(activeChordCols.cols);
    const t = setTimeout(() => setFlashCols([]), 480);
    return () => clearTimeout(t);
  }, [activeChordCols]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -16;
    setTilt({ x, y });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const skinClass = `skin-${skin}`;
  const pct = 100 / size;

  return (
    <div
      ref={boardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`game-board w-full select-none ${shaking ? "board-shake" : ""} ${skinClass}`}
      style={{
        maxWidth: 480,
        margin: "0 auto",
        transform: `perspective(1000px) rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
        transition: "transform 0.15s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        transformStyle: "preserve-3d",
      }}
    >
      <div
        ref={frameRef}
        className={`rounded-3xl p-2.5 sm:p-3 relative transition-shadow duration-300 ${feverActive ? "fever-aura" : ""}`}
        style={{
          background: isDark ? "#1a1930" : "#ffffff",
          boxShadow: feverActive
            ? undefined
            : isDark
              ? "0 1px 3px rgba(0,0,0,0.3), 0 12px 40px rgba(0,0,0,0.5), 0 32px 80px rgba(0,0,0,0.35), var(--audio-glow, 0 0 0 transparent)"
              : "0 1px 3px rgba(0,0,0,0.06), 0 12px 40px rgba(100,100,140,0.18), 0 32px 80px rgba(100,100,160,0.12), var(--audio-glow, 0 0 0 transparent)",
          border: feverActive
            ? "2px solid rgba(236, 72, 153, 0.8)"
            : isDark
              ? "1px solid rgba(100,90,180,0.25)"
              : "1px solid rgba(220,220,240,0.8)",
          transform: "translateZ(20px)",
        }}
      >
        {/* AI Coach Directional Hint Badge */}
        {hintDirection && (
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-40 px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-black shadow-lg flex items-center gap-1.5 animate-bounce pointer-events-none">
            <span>{ARROW_BY_DIR[hintDirection]}</span>
            <span className="uppercase tracking-wider">Best: {hintDirection}</span>
          </div>
        )}

        <div
          className="rounded-2xl p-1.5 sm:p-2 relative"
          style={{
            background: isDark
              ? "linear-gradient(160deg, #13112a 0%, #0f0e22 100%)"
              : "linear-gradient(160deg, #f1f0f8 0%, #eceaf6 100%)",
            boxShadow: isDark
              ? "inset 0 2px 8px rgba(0,0,0,0.4)"
              : "inset 0 2px 8px rgba(120,100,200,0.10)",
          }}
        >
          {/* Audio-Reactive Column Shockwaves */}
          {flashCols.length > 0 && (
            <div className="absolute inset-2 pointer-events-none z-10 overflow-hidden rounded-xl">
              {flashCols.map((col) => (
                <div
                  key={`${activeChordCols.id}-${col}`}
                  className="col-shockwave absolute top-0 bottom-0 rounded-xl"
                  style={{
                    left: `${col * pct}%`,
                    width: `${pct}%`,
                    background: "linear-gradient(180deg, rgba(108,99,255,0.28), rgba(236,72,153,0.12), transparent)",
                  }}
                />
              ))}
            </div>
          )}

          {/* Classic Grid Cells — instant movement with original tile animations */}
          <div className="relative">
            <div
              className={`grid ${
                size >= 6
                  ? "gap-1.5"
                  : size === 5
                    ? "gap-1.5 sm:gap-2"
                    : "gap-2 sm:gap-[10px]"
              }`}
              style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
            >
              {grid.flat().map((cell, i) => {
                const r = Math.floor(i / size);
                const c = i % size;
                const isSelected = selectedCell?.r === r && selectedCell?.c === c;
                const isClickable = activePowerUp && cell && !cell.isObstacle;
                const isPortal = portals.some(
                  (p) => (p.a.r === r && p.a.c === c) || (p.b.r === r && p.b.c === c)
                );
                const conveyor = conveyors.find((cv) => cv.r === r && cv.c === c);
                const isBossTarget = telegraphedCells.some((t) => t.r === r && t.c === c);
                const isWeakPoint = weakPointCell?.r === r && weakPointCell?.c === c;

                return (
                  <div
                    key={i}
                    onClick={() => onCellClick?.(r, c)}
                    className={`w-full rounded-xl aspect-square relative transition-all duration-200
                               ${isClickable ? "cursor-crosshair hover:scale-105 hover:brightness-125" : ""}
                               ${isSelected ? "ring-4 ring-yellow-400 ring-offset-2 ring-offset-neutral-900" : ""}`}
                    style={{
                      background: isDark
                        ? "rgba(50,44,110,0.35)"
                        : "rgba(180,175,210,0.22)",
                      boxShadow: isDark
                        ? "inset 0 2px 4px rgba(0,0,0,0.3)"
                        : "inset 0 2px 4px rgba(100,80,180,0.10)",
                      transform: isSelected ? "translateZ(30px)" : "translateZ(10px)",
                    }}
                  >
                    {/* Portal cell marker */}
                    {isPortal && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                        <div className="w-[75%] h-[75%] rounded-full border-2 border-dashed border-cyan-400/70 bg-cyan-500/10 flex items-center justify-center portal-ring text-sm">
                          🌀
                        </div>
                      </div>
                    )}

                    {/* Conveyor cell marker */}
                    {conveyor && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-65 text-base">
                        {ARROW_BY_DIR[conveyor.dir]}
                      </div>
                    )}

                    {/* Boss Weak-Point Bullseye */}
                    {isWeakPoint && (
                      <div className="absolute inset-0 rounded-xl border-2 border-amber-400 bg-amber-400/15 pointer-events-none z-20 flex items-start justify-start p-1 animate-pulse">
                        <span className="text-[11px] leading-none">🎯</span>
                      </div>
                    )}

                    {/* Boss Telegraphed Warning Marker */}
                    {isBossTarget && (
                      <div className="absolute inset-0 rounded-xl border-2 border-red-500 bg-red-500/15 animate-pulse pointer-events-none z-20 flex items-end justify-start p-1">
                        <span className="text-[10px] leading-none">⚠️</span>
                      </div>
                    )}

                    {cell && <Tile cell={cell} skin={skin} compact={size >= 6} />}

                    {/* Hammer targeting overlay */}
                    {activePowerUp === "hammer" && cell && !cell.isObstacle && (
                      <div className="absolute inset-0 bg-red-500/20 rounded-xl flex items-center justify-center text-lg pointer-events-none animate-pulse z-30">
                        🔨
                      </div>
                    )}

                    {/* Swapper targeting overlay */}
                    {activePowerUp === "swapper" && cell && !cell.isObstacle && !isSelected && (
                      <div className="absolute inset-0 bg-blue-500/20 rounded-xl flex items-center justify-center text-lg pointer-events-none hover:bg-blue-500/40 z-30">
                        🧲
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Merge Particle Canvas */}
            <MergeParticles burst={mergeBurst} gridSize={size} theme={particleTheme} />
          </div>
        </div>
      </div>
    </div>
  );
}
