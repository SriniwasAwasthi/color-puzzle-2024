import React from "react";
import { Cell } from "../game/logic";
import { GEM_EMBLEMS, ZODIAC_EMBLEMS, TileSkinId } from "../game/cosmetics";

interface TileProps {
  cell: Cell;
  skin?: TileSkinId;
  compact?: boolean;
  mini?: boolean;
}

function getTileClass(value: number, isObstacle?: boolean, isWildcard?: boolean, isMystery?: boolean): string {
  if (isObstacle) {
    return "tile tile-obstacle bg-gradient-to-br from-neutral-600 to-neutral-800 dark:from-neutral-800 dark:to-neutral-950 border-2 border-neutral-500 shadow-[0_4px_0_#262626]";
  }
  if (isMystery) return "tile bg-gradient-to-br from-emerald-500 via-teal-500 to-amber-500 text-white shadow-[0_4px_0_#065f46]";
  if (isWildcard) return "tile tile-wildcard";
  if (value >= 4096) return "tile tile-4096";
  if (value >= 2024) return "tile tile-2024";
  if (value >= 1024) return "tile tile-1024";
  if (value >= 512) return "tile tile-512";
  if (value >= 256) return "tile tile-256";
  if (value >= 128) return "tile tile-128";
  if (value >= 64) return "tile tile-64";
  if (value >= 32) return "tile tile-32";
  if (value >= 16) return "tile tile-16";
  if (value >= 8) return "tile tile-8";
  if (value >= 4) return "tile tile-4";
  return "tile tile-2";
}

function getFontSize(value: number, compact?: boolean, mini?: boolean): string {
  if (mini) {
    const d = String(value).length;
    if (d >= 4) return "text-[7px] sm:text-[8px] leading-none";
    if (d === 3) return "text-[8px] sm:text-[9px] leading-none";
    return "text-[10px] sm:text-[11px] leading-none";
  }
  if (compact) {
    const d = String(value).length;
    if (d >= 4) return "text-[11px] sm:text-[13px]";
    if (d === 3) return "text-[13px] sm:text-[16px]";
    return "text-[16px] sm:text-[20px]";
  }
  const d = String(value).length;
  if (d >= 5) return "text-[13px] sm:text-[15px] md:text-[19px] lg:text-[22px]";
  if (d === 4) return "text-[16px] sm:text-[19px] md:text-[25px] lg:text-[28px]";
  if (d === 3) return "text-[20px] sm:text-[23px] md:text-[30px] lg:text-[34px]";
  return "text-[26px] sm:text-[30px] md:text-[38px] lg:text-[42px]";
}

export const Tile = React.memo(function Tile({ cell, skin = "classic", compact = false, mini = false }: TileProps) {
  const tileClass = getTileClass(cell.value, cell.isObstacle, cell.isWildcard, cell.isMystery);
  const sizeClass = getFontSize(cell.value, compact, mini);
  const animClass = mini ? "" : cell.isMerged ? "tile-merged" : cell.isNew ? "tile-new" : "";
  const hideOverlays = compact || mini;

  let specialStyle: React.CSSProperties = {};
  if (cell.isFrozen) {
    specialStyle = {
      border: "3px solid #a5f3fc",
      boxShadow: "inset 0 0 15px rgba(165, 243, 252, 0.85), 0 4px 12px rgba(6, 182, 212, 0.4)",
    };
  } else if (cell.bombTimer !== undefined) {
    const urgent = cell.bombTimer <= 2;
    specialStyle = {
      border: `3px solid ${urgent ? "#ef4444" : "#f97316"}`,
      boxShadow: urgent
        ? "inset 0 0 16px rgba(239, 68, 68, 0.85), 0 0 16px rgba(239, 68, 68, 0.7)"
        : "inset 0 0 12px rgba(249, 115, 22, 0.7), 0 4px 12px rgba(249, 115, 22, 0.4)",
    };
  } else if (cell.isMagnet) {
    specialStyle = {
      border: "3px dashed #f43f5e",
      boxShadow: "inset 0 0 12px rgba(244, 63, 94, 0.7), 0 4px 12px rgba(244, 63, 94, 0.35)",
    };
  } else if (cell.isDoubleScore) {
    specialStyle = {
      border: "3px solid #fbbf24",
      boxShadow: "inset 0 0 15px rgba(251, 191, 36, 0.9), 0 4px 15px rgba(245, 158, 11, 0.5)",
    };
  }

  const gemIcon =
    !cell.isObstacle && !cell.isWildcard
      ? skin === "gems"
        ? GEM_EMBLEMS[cell.value] || "✨"
        : skin === "zodiac"
          ? ZODIAC_EMBLEMS[cell.value] || "✦"
          : null
      : null;

  return (
    <div
      className={`w-full h-full ${mini ? "rounded-[4px]" : "rounded-xl"} flex flex-col items-center justify-center font-black select-none tracking-tight relative ${tileClass} ${sizeClass} ${animClass}`}
      style={{
        textShadow: cell.isObstacle || mini ? "none" : "0 1px 3px rgba(0,0,0,0.45), 0 0 8px rgba(0,0,0,0.2)",
        boxShadow: mini ? "none" : undefined,
        zIndex: cell.isMerged ? 10 : 1,
        ...specialStyle,
      }}
    >
      {gemIcon && !hideOverlays && (
        <span className="text-[11px] sm:text-xs leading-none mb-0.5 drop-shadow">
          {gemIcon}
        </span>
      )}

      <span>
        {cell.isArenaWall ? "⬛" : cell.isObstacle ? "🪨" : cell.isMystery ? "🎁" : cell.isWildcard ? "🦎" : cell.value}
      </span>

      {/* Special Badge Overlays */}
      {cell.isFrozen && !hideOverlays && (
        <div className="absolute top-1 right-1 text-[10px] sm:text-xs select-none pointer-events-none filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] animate-pulse">
          ❄️
        </div>
      )}
      {cell.isMagnet && !hideOverlays && (
        <div className="absolute top-1 right-1 text-[10px] sm:text-xs select-none pointer-events-none filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">
          🧲
        </div>
      )}
      {cell.isDoubleScore && !hideOverlays && (
        <div className="absolute top-1 right-1 text-[10px] sm:text-xs select-none pointer-events-none filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] animate-bounce">
          ✨
        </div>
      )}
      {cell.bombTimer !== undefined && !hideOverlays && (
        <div
          className={`absolute top-1 right-1 px-1 py-0.5 rounded-md text-[9px] sm:text-[10px] font-black leading-none text-white select-none pointer-events-none ${
            cell.bombTimer <= 2 ? "bg-red-600 animate-bounce" : "bg-orange-600"
          }`}
        >
          💣{cell.bombTimer}
        </div>
      )}
      {cell.isWildcard && !hideOverlays && (
        <div className="absolute bottom-1 text-[8px] font-extrabold uppercase tracking-wider text-white/90 pointer-events-none">
          WILD
        </div>
      )}
      {cell.isMystery && !hideOverlays && (
        <div className="absolute bottom-1 text-[8px] font-extrabold uppercase tracking-wider text-white/95 pointer-events-none">
          CRATE
        </div>
      )}
    </div>
  );
});
