import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { LevelConfig } from "../../game/levels";
import { LeaderboardEntry } from "../../hooks/useLeaderboard";
import { PlayerStats } from "../../hooks/usePlayerStats";
import { useTheme } from "../../context/ThemeContext";

interface GauntletSectionProps {
  weekKey: string;
  stages: LevelConfig[];
  currentStage: number;
  isGauntletActive: boolean;
  onStartGauntlet: (stageIdx: number) => void;
  entries: LeaderboardEntry[];
  onClearLeaderboard: () => void;
  stats: PlayerStats;
}

const MEDALS = ["🥇", "🥈", "🥉", "4️⃣", "5️⃣"];

export function GauntletSection({
  weekKey,
  stages,
  currentStage,
  isGauntletActive,
  onStartGauntlet,
  entries,
  onClearLeaderboard,
  stats,
}: GauntletSectionProps) {
  const { isDark } = useTheme();
  const cardBg = isDark ? "rgba(26, 25, 48, 0.9)" : "rgba(255, 255, 255, 0.92)";
  const borderCol = isDark ? "rgba(108, 99, 255, 0.28)" : "rgba(200, 195, 230, 0.75)";
  const textAccent = isDark ? "#c4bcff" : "#4a3fa0";
  const textMuted = isDark ? "#7d74a8" : "#8b83b0";

  const winRate =
    stats.totalGames > 0 ? Math.round((stats.totalWins / stats.totalGames) * 100) : 0;

  const scoreTrend = stats.recentMatches.map((m, i) => ({
    game: `#${i + 1}`,
    score: m.score,
  }));

  const dirData = [
    { dir: "↑ Up", count: stats.directionCounts.up },
    { dir: "↓ Down", count: stats.directionCounts.down },
    { dir: "← Left", count: stats.directionCounts.left },
    { dir: "→ Right", count: stats.directionCounts.right },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-4 py-3.5 sm:py-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-16 flex flex-col gap-3.5 sm:gap-6 animate-fade-in">
      {/* Competitive Arena Hero */}
      <div
        className="rounded-3xl p-4 sm:p-6 border flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4"
        style={{
          background: isDark
            ? "linear-gradient(135deg, rgba(236,72,153,0.18), rgba(26,25,48,0.95))"
            : "linear-gradient(135deg, rgba(252,231,243,0.8), rgba(255,255,255,0.95))",
          borderColor: "rgba(236,72,153,0.4)",
        }}
      >
        <div>
          <div className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-pink-400">
            🏟️ Arena · {weekKey} (Resets Every Monday)
          </div>
          <h2
            className="text-xl sm:text-3xl font-black tracking-tight mt-0.5"
            style={{
              background: "linear-gradient(135deg, #EC4899 0%, #f59e0b 55%, #6C63FF 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Weekly 3-Stage Gauntlet
          </h2>
          <p className="text-[11px] sm:text-xs mt-0.5 sm:mt-1" style={{ color: textMuted }}>
            Survive 3 escalating rounds back-to-back while carrying over Coins & Power-Ups! Clear Stage 3 for the Trophy Box.
          </p>
        </div>

        <button
          onClick={() => onStartGauntlet(isGauntletActive ? currentStage : 0)}
          className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-2xl text-xs sm:text-sm font-black text-white shrink-0 transition-all hover:scale-105 active:scale-95 shadow-lg"
          style={{
            background: "linear-gradient(135deg, #EC4899, #f59e0b)",
            boxShadow: "0 6px 24px rgba(236,72,153,0.35)",
          }}
        >
          {isGauntletActive ? `⚔️ Resume Stage ${currentStage + 1}` : "⚔️ Start Gauntlet Run"}
        </button>
      </div>

      {/* 3-Stage Progression Ladder */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        {stages.map((st, idx) => {
          const isCurrent = isGauntletActive && idx === currentStage;
          const isCleared = isGauntletActive && idx < currentStage;
          return (
            <div
              key={st.id}
              className="p-4 sm:p-5 rounded-3xl border flex flex-col justify-between gap-2.5 sm:gap-3"
              style={{
                background: cardBg,
                borderColor: isCurrent ? "#EC4899" : isCleared ? "#10b981" : borderCol,
              }}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase px-2.5 py-0.5 rounded-full bg-pink-500/15 text-pink-400">
                    Stage {idx + 1} / 3
                  </span>
                  <span className="text-xs font-black text-amber-500">+{st.rewardCoins} 🪙</span>
                </div>
                <h4 className="text-base font-black mt-3" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                  {st.name.replace(/^Gauntlet Stage \d+:\s*/, "")}
                </h4>
                <div className="text-xs mt-1.5 space-y-1" style={{ color: textMuted }}>
                  <div>Grid: <strong style={{ color: textAccent }}>{st.gridSize}×{st.gridSize}</strong> · Goal: <strong className="text-amber-500">{st.targetTile}</strong></div>
                  <div>
                    Hazards:{" "}
                    {st.boss
                      ? `${st.boss.emoji} ${st.boss.name} (${st.boss.maxHp} HP) + Portals`
                      : st.frozenTilesCount || st.bombTilesCount
                        ? "❄️ Frozen + 💣 Bombs + 🦎 Wildcard"
                        : "Clean Classic Board"}
                  </div>
                </div>
              </div>

              <button
                onClick={() => onStartGauntlet(idx)}
                className="w-full py-2 rounded-xl text-xs font-black text-white transition-all hover:scale-[1.02]"
                style={{
                  background: isCleared
                    ? "linear-gradient(135deg, #10b981, #059669)"
                    : "linear-gradient(135deg, #6C63FF, #EC4899)",
                }}
              >
                {isCleared ? "Replay Stage" : isCurrent ? "Continue Stage ➔" : `Launch Stage ${idx + 1}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Leaderboard & Career Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Top-5 Leaderboard */}
        <div className="rounded-3xl p-5 border flex flex-col gap-3" style={{ background: cardBg, borderColor: borderCol }}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider" style={{ color: textAccent }}>
              🏆 Top 5 High Scores
            </h3>
            {entries.length > 0 && (
              <button
                onClick={onClearLeaderboard}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg border"
                style={{ borderColor: borderCol, color: textMuted }}
              >
                Clear
              </button>
            )}
          </div>

          {entries.length === 0 ? (
            <div className="py-12 text-center text-xs opacity-65" style={{ color: textMuted }}>
              No recorded scores yet — finish a run to claim #1!
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {entries.map((e, i) => (
                <div
                  key={i}
                  className="px-3 py-2.5 rounded-xl flex items-center justify-between gap-2"
                  style={{
                    background: i % 2 === 0 ? "rgba(108,99,255,0.08)" : "transparent",
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{MEDALS[i]}</span>
                    <span className="text-sm font-black tabular-nums" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                      {e.score.toLocaleString()}
                    </span>
                    {e.won && (
                      <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-500">
                        WIN
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold flex items-center gap-3" style={{ color: textMuted }}>
                    <span>{e.moves} moves</span>
                    <span className="font-black text-amber-500">{e.highestTile}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Career Analytics Charts */}
        <div className="rounded-3xl p-5 border flex flex-col gap-4" style={{ background: cardBg, borderColor: borderCol }}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider" style={{ color: textAccent }}>
              📊 Career Performance
            </h3>
            <span className="text-xs font-black text-emerald-400">
              {stats.totalGames} Matches · {winRate}% Win Rate
            </span>
          </div>

          <div className="h-36 w-full">
            {scoreTrend.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs opacity-60" style={{ color: textMuted }}>
                Finish matches to chart score trends
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={scoreTrend}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="game" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} width={40} />
                  <Tooltip />
                  <Area type="monotone" dataKey="score" stroke="#EC4899" fill="#EC4899" fillOpacity={0.25} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="h-32 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dirData}>
                <XAxis dataKey="dir" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} width={32} />
                <Tooltip />
                <Bar dataKey="count" fill="#6C63FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
