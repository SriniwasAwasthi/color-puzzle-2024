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
import { PlayerStats } from "../hooks/usePlayerStats";
import { useTheme } from "../context/ThemeContext";

interface StatsDashboardModalProps {
  stats: PlayerStats;
  onClose: () => void;
}

export function StatsDashboardModal({ stats, onClose }: StatsDashboardModalProps) {
  const { isDark } = useTheme();
  const panelBg = isDark ? "#16152a" : "#ffffff";
  const borderCol = isDark ? "rgba(100,90,180,0.3)" : "rgba(200,195,230,0.8)";
  const textCol = isDark ? "#c4bcff" : "#4a3fa0";

  const winRate =
    stats.totalGames > 0 ? Math.round((stats.totalWins / stats.totalGames) * 100) : 0;

  const scoreTrend = stats.recentMatches.map((m, i) => ({
    game: `#${i + 1}`,
    score: m.score,
    tile: m.highestTile,
  }));

  const dirData = [
    { dir: "↑ Up", count: stats.directionCounts.up },
    { dir: "↓ Down", count: stats.directionCounts.down },
    { dir: "← Left", count: stats.directionCounts.left },
    { dir: "→ Right", count: stats.directionCounts.right },
  ];

  const tileData = Object.entries(stats.tileCounts)
    .map(([tile, count]) => ({ tile: Number(tile), label: tile, count }))
    .sort((a, b) => a.tile - b.tile);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-3xl p-6 flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
        style={{ background: panelBg, border: `1.5px solid ${borderCol}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider" style={{ color: textCol }}>
              📊 Career Stats & Analytics
            </h3>
            <p className="text-xs opacity-75" style={{ color: isDark ? "#8b82cc" : "#6c63ff" }}>
              Score progression, tile milestones & swipe habits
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

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { label: "Matches", val: stats.totalGames },
            { label: "Win Rate", val: `${winRate}%` },
            { label: "Total Merges", val: stats.totalMerges.toLocaleString() },
            { label: "Total Moves", val: stats.totalMoves.toLocaleString() },
          ].map((k) => (
            <div
              key={k.label}
              className="p-3 rounded-2xl border text-center"
              style={{ background: isDark ? "#1d1b38" : "#fbfbfe", borderColor: borderCol }}
            >
              <div className="text-[10px] font-black uppercase opacity-70" style={{ color: textCol }}>
                {k.label}
              </div>
              <div className="text-lg font-black mt-0.5 text-amber-500">{k.val}</div>
            </div>
          ))}
        </div>

        {/* Score Progression Chart */}
        <div className="p-3.5 rounded-2xl border" style={{ background: isDark ? "#1d1b38" : "#fbfbfe", borderColor: borderCol }}>
          <div className="text-xs font-black uppercase mb-2" style={{ color: textCol }}>
            Recent Score Progression
          </div>
          {scoreTrend.length === 0 ? (
            <div className="h-36 flex items-center justify-center text-xs opacity-60" style={{ color: textCol }}>
              Finish a game to plot your score trend!
            </div>
          ) : (
            <div className="h-40 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={scoreTrend}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="game" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} width={42} />
                  <Tooltip />
                  <Area type="monotone" dataKey="score" stroke="#6C63FF" fill="#6C63FF" fillOpacity={0.28} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Swipe Direction Heatmap */}
          <div className="p-3.5 rounded-2xl border" style={{ background: isDark ? "#1d1b38" : "#fbfbfe", borderColor: borderCol }}>
            <div className="text-xs font-black uppercase mb-2" style={{ color: textCol }}>
              Swipe Direction Habits
            </div>
            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dirData}>
                  <XAxis dataKey="dir" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} width={34} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#EC4899" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Top Tile Distribution */}
          <div className="p-3.5 rounded-2xl border" style={{ background: isDark ? "#1d1b38" : "#fbfbfe", borderColor: borderCol }}>
            <div className="text-xs font-black uppercase mb-2" style={{ color: textCol }}>
              Top Tile Distribution
            </div>
            {tileData.length === 0 ? (
              <div className="h-36 flex items-center justify-center text-xs opacity-60" style={{ color: textCol }}>
                No completed matches yet.
              </div>
            ) : (
              <div className="h-36 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={tileData}>
                    <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} width={28} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
