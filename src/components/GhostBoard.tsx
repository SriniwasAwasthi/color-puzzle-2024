import { useEffect, useMemo, useState } from "react";
import { GhostRecording, makeRng, makeStepRng } from "../utils/seededRandom";
import { Grid, initGameSeeded, move, addSeededTile, getHighestTile } from "../game/logic";
import { computeBestHint } from "../game/aiHeuristic";
import { useTheme } from "../context/ThemeContext";
import { Tile } from "./Tile";

interface GhostBoardProps {
  recording: GhostRecording;
  playerMoveCount: number;
  playerScore: number;
}

/** Generate an offline AI Rival Ghost run for any seed */
export function buildRivalGhost(seed: number, maxMoves: number = 60): GhostRecording {
  const rng = makeRng(seed);
  let grid = initGameSeeded(rng, 4, 0);
  const moves: GhostRecording["moves"] = [];
  const scores: number[] = [];
  const timesMs: number[] = [];
  let totalScore = 0;

  for (let step = 1; step <= maxMoves; step++) {
    const hint = computeBestHint(grid);
    if (!hint) break;
    const res = move(grid, hint.bestDirection);
    if (!res.moved) break;
    totalScore += res.score;
    grid = addSeededTile(res.grid, makeStepRng(seed, step));
    moves.push(hint.bestDirection);
    scores.push(totalScore);
    timesMs.push(step * 850);
  }

  return {
    seed,
    playerName: "AI Rival Ghost",
    moves,
    scores,
    timesMs,
    finalScore: totalScore,
    highestTile: getHighestTile(grid),
    won: getHighestTile(grid) >= 2024,
  };
}

export function GhostBoard({ recording, playerMoveCount, playerScore }: GhostBoardProps) {
  const { isDark } = useTheme();
  const [ghostStep, setGhostStep] = useState(0);
  const [expanded, setExpanded] = useState(false);

  // Sync ghost playback step with player's moves (or live time)
  useEffect(() => {
    setGhostStep(Math.min(recording.moves.length, playerMoveCount));
  }, [playerMoveCount, recording.moves.length]);

  const ghostState = useMemo<{ grid: Grid; score: number }>(() => {
    const rng = makeRng(recording.seed);
    let g = initGameSeeded(rng, 4, 0);
    let sc = 0;
    for (let i = 0; i < ghostStep && i < recording.moves.length; i++) {
      const res = move(g, recording.moves[i]);
      if (res.moved) {
        sc += res.score;
        g = addSeededTile(res.grid, makeStepRng(recording.seed, i + 1));
      }
    }
    return { grid: g, score: recording.scores[ghostStep - 1] ?? sc };
  }, [recording, ghostStep]);

  const ahead = playerScore - ghostState.score;
  const ghostMaxTile = getHighestTile(ghostState.grid);
  const lastDir = ghostStep > 0 ? recording.moves[ghostStep - 1] : null;
  const dirIcon =
    lastDir === "up" ? "⬆️" : lastDir === "down" ? "⬇️" : lastDir === "left" ? "⬅️" : lastDir === "right" ? "➡️" : "⏸️";

  return (
    <div
      className="w-full max-w-md mb-3 p-3 rounded-2xl flex flex-col gap-3"
      style={{
        background: isDark ? "rgba(26,25,48,0.88)" : "rgba(255,255,255,0.88)",
        border: `1px solid ${isDark ? "rgba(108,99,255,0.35)" : "rgba(108,99,255,0.28)"}`,
      }}
    >
      <div className="flex items-center gap-3">
        {/* Crisp Square Mini 4x4 Ghost Board */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          title={expanded ? "Collapse Ghost Board" : "Click to enlarge AI Rival Ghost board"}
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl p-1.5 shrink-0 grid grid-cols-4 grid-rows-4 gap-1 overflow-hidden border transition-transform hover:scale-[1.03]"
          style={{
            background: isDark ? "#0f0e22" : "#eceaf6",
            borderColor: isDark ? "rgba(108,99,255,0.35)" : "rgba(108,99,255,0.22)",
          }}
        >
          {ghostState.grid.flat().map((cell, i) => (
            <div
              key={i}
              className="w-full h-full min-w-0 min-h-0 rounded-[4px] relative overflow-hidden"
              style={{ background: isDark ? "rgba(50,44,110,0.45)" : "rgba(180,175,210,0.35)" }}
            >
              {cell && <Tile cell={cell} mini />}
            </div>
          ))}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black flex items-center gap-1 truncate" style={{ color: isDark ? "#c4bcff" : "#4a3fa0" }}>
              👻 {recording.playerName}
            </span>
            <span
              className="text-[10px] font-black px-2 py-0.5 rounded-full shrink-0"
              style={{
                background: ahead >= 0 ? "rgba(16,185,129,0.18)" : "rgba(239,68,68,0.18)",
                color: ahead >= 0 ? "#10b981" : "#ef4444",
              }}
            >
              {ahead >= 0 ? `+${ahead.toLocaleString()} ahead` : `${ahead.toLocaleString()} behind`}
            </span>
          </div>

          <div className="text-[11px] mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5" style={{ color: isDark ? "#8b82cc" : "#6b6490" }}>
            <span>Ghost Score: <strong className="text-amber-500">{ghostState.score.toLocaleString()}</strong></span>
            <span>·</span>
            <span>Step {ghostStep}/{recording.moves.length}</span>
            <span>·</span>
            <span>Max <strong>{ghostMaxTile}</strong></span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-black/15 dark:bg-white/10 mt-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-300"
              style={{
                width: `${recording.moves.length ? (ghostStep / recording.moves.length) * 100 : 0}%`,
              }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold" style={{ color: isDark ? "#7d74a8" : "#6b6490" }}>
              Last move: {dirIcon}
            </span>
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="text-[10px] font-black px-2 py-0.5 rounded-lg border transition-colors"
              style={{
                borderColor: isDark ? "rgba(108,99,255,0.4)" : "rgba(108,99,255,0.3)",
                color: isDark ? "#c4bcff" : "#4a3fa0",
                background: isDark ? "rgba(108,99,255,0.14)" : "rgba(108,99,255,0.08)",
              }}
            >
              {expanded ? "Hide Large View" : "👁️ View Ghost Board"}
            </button>
          </div>
        </div>
      </div>

      {/* Expandable Large Clear Ghost Board View */}
      {expanded && (
        <div
          className="pt-2 border-t flex flex-col items-center gap-2 animate-fade-in"
          style={{ borderColor: isDark ? "rgba(108,99,255,0.22)" : "rgba(108,99,255,0.15)" }}
        >
          <div className="text-[10px] font-black uppercase tracking-wider" style={{ color: isDark ? "#a99fff" : "#5b4fc4" }}>
            Live AI Rival Snapshot · Step {ghostStep} of {recording.moves.length}
          </div>
          <div
            className="w-56 h-56 sm:w-64 sm:h-64 rounded-2xl p-2 grid grid-cols-4 grid-rows-4 gap-1.5 border"
            style={{
              background: isDark ? "#0f0e22" : "#eceaf6",
              borderColor: isDark ? "rgba(108,99,255,0.35)" : "rgba(108,99,255,0.22)",
            }}
          >
            {ghostState.grid.flat().map((cell, i) => (
              <div
                key={i}
                className="w-full h-full min-w-0 min-h-0 rounded-xl relative overflow-hidden"
                style={{ background: isDark ? "rgba(50,44,110,0.4)" : "rgba(180,175,210,0.3)" }}
              >
                {cell && <Tile cell={cell} compact />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
