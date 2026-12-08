import { useMemo, useState } from "react";
import { CAMPAIGN_LEVELS } from "../../game/levels";
import { useTheme } from "../../context/ThemeContext";

interface MapsSectionProps {
  completedLevels: number[];
  onSelectLevel: (levelId: number) => void;
}

type ChapterFilter = "all" | "ch1" | "ch2" | "ch3" | "bosses";

export function MapsSection({ completedLevels, onSelectLevel }: MapsSectionProps) {
  const { isDark } = useTheme();
  const [filter, setFilter] = useState<ChapterFilter>("all");

  const isLevelUnlocked = (id: number) => id === 1 || completedLevels.includes(id - 1);

  const nextUnlockedId = useMemo(() => {
    const next = CAMPAIGN_LEVELS.find(
      (l) => isLevelUnlocked(l.id) && !completedLevels.includes(l.id)
    );
    return next ? next.id : CAMPAIGN_LEVELS[0].id;
  }, [completedLevels]);

  const bossesDefeated = useMemo(
    () => CAMPAIGN_LEVELS.filter((l) => l.boss && completedLevels.includes(l.id)).length,
    [completedLevels]
  );
  const totalBosses = useMemo(
    () => CAMPAIGN_LEVELS.filter((l) => Boolean(l.boss)).length,
    []
  );

  const visibleLevels = useMemo(() => {
    if (filter === "ch1") return CAMPAIGN_LEVELS.filter((l) => l.id <= 25);
    if (filter === "ch2") return CAMPAIGN_LEVELS.filter((l) => l.id > 25 && l.id <= 50);
    if (filter === "ch3") return CAMPAIGN_LEVELS.filter((l) => l.id > 50);
    if (filter === "bosses") return CAMPAIGN_LEVELS.filter((l) => Boolean(l.boss));
    return CAMPAIGN_LEVELS;
  }, [filter]);

  const cardBg = isDark ? "rgba(26, 25, 48, 0.9)" : "rgba(255, 255, 255, 0.92)";
  const borderCol = isDark ? "rgba(108, 99, 255, 0.28)" : "rgba(200, 195, 230, 0.75)";
  const textAccent = isDark ? "#c4bcff" : "#4a3fa0";
  const textMuted = isDark ? "#7d74a8" : "#8b83b0";

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-3.5 sm:py-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-16 flex flex-col gap-3.5 sm:gap-6 animate-fade-in">
      {/* Campaign Progress Hero Card */}
      <div
        className="rounded-3xl p-4 sm:p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
        style={{ background: cardBg, borderColor: borderCol }}
      >
        <div className="flex-1 min-w-0">
          <div className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-pink-400">
            Campaign Progression
          </div>
          <h2
            className="text-xl sm:text-3xl font-black tracking-tight mt-0.5"
            style={{
              background: "linear-gradient(135deg, #6C63FF 0%, #EC4899 60%, #f59e0b 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            World Map & Boss Stages
          </h2>
          <p className="text-xs mt-0.5 sm:mt-1" style={{ color: textMuted }}>
            {completedLevels.length} / {CAMPAIGN_LEVELS.length} Levels Cleared · {bossesDefeated}/{totalBosses} Bosses Defeated
          </p>

          <div className="w-full h-2 sm:h-2.5 rounded-full bg-black/20 dark:bg-white/10 mt-2.5 sm:mt-3 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-500 transition-all duration-300"
              style={{
                width: `${(completedLevels.length / CAMPAIGN_LEVELS.length) * 100}%`,
              }}
            />
          </div>
        </div>

        <button
          onClick={() => onSelectLevel(nextUnlockedId)}
          className="px-4 py-2.5 sm:px-5 sm:py-3 rounded-2xl text-xs sm:text-sm font-black text-white shrink-0 transition-all hover:scale-105 active:scale-95 shadow-lg"
          style={{
            background: "linear-gradient(135deg, #10b981, #059669)",
            boxShadow: "0 6px 24px rgba(16,185,129,0.35)",
          }}
        >
          ▶ Play Level {nextUnlockedId}
        </button>
      </div>

      {/* Chapter Filters */}
      <div className="flex gap-1.5 flex-wrap">
        {(
          [
            { id: "all", label: "All (75)", full: "All (1–75)" },
            { id: "ch1", label: "Ch.1 · 1–25", full: "Ch.1 Sanctuary (1–25)" },
            { id: "ch2", label: "Ch.2 · 26–50", full: "Ch.2 Ascension (26–50)" },
            { id: "ch3", label: "Ch.3 · 51–75", full: "Ch.3 Infinity (51–75)" },
            { id: "bosses", label: "👑 Bosses", full: "👑 Bosses Only" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-black transition-all border shrink-0 active:scale-95"
            style={{
              background:
                filter === tab.id
                  ? "linear-gradient(135deg, #6C63FF, #EC4899)"
                  : cardBg,
              borderColor: filter === tab.id ? "transparent" : borderCol,
              color: filter === tab.id ? "#fff" : textAccent,
            }}
          >
            <span className="sm:hidden">{tab.label}</span>
            <span className="hidden sm:inline">{tab.full}</span>
          </button>
        ))}
      </div>

      {/* Winding Progression Path / Stage Grid */}
      <div className="relative flex flex-col items-center gap-3 sm:gap-5 py-1 sm:py-2">
        <div
          className="hidden sm:block absolute top-6 bottom-6 w-1 rounded-full opacity-25 pointer-events-none"
          style={{
            background: "linear-gradient(to bottom, #6C63FF, #EC4899, #f59e0b)",
            left: "50%",
            transform: "translateX(-50%)",
          }}
        />

        {visibleLevels.map((lvl, idx) => {
          const unlocked = isLevelUnlocked(lvl.id);
          const completed = completedLevels.includes(lvl.id);
          const isLeft = idx % 2 === 0;

          const hazards: string[] = [];
          if (lvl.obstacleCount > 0) hazards.push(`🪨×${lvl.obstacleCount}`);
          if (lvl.frozenTilesCount) hazards.push(`❄️×${lvl.frozenTilesCount}`);
          if (lvl.bombTilesCount) hazards.push(`💣×${lvl.bombTilesCount}`);
          if (lvl.portalPairsCount) hazards.push("🌀");
          if (lvl.wildcardTilesCount) hazards.push("🦎");
          if (lvl.magnetTilesCount) hazards.push("🧲");

          return (
            <div
              key={lvl.id}
              className={`w-full sm:w-[46%] z-10 ${
                isLeft ? "sm:self-start" : "sm:self-end"
              }`}
            >
              <button
                disabled={!unlocked}
                onClick={() => onSelectLevel(lvl.id)}
                className={`w-full p-3 sm:p-4 rounded-2xl border flex items-center gap-3 sm:gap-3.5 text-left transition-all active:scale-[0.99] ${
                  unlocked
                    ? "hover:scale-[1.02] cursor-pointer shadow-lg"
                    : "opacity-50 cursor-not-allowed"
                }`}
                style={{
                  background: lvl.boss && unlocked
                    ? isDark
                      ? "linear-gradient(135deg, rgba(127,29,29,0.45), rgba(26,25,48,0.95))"
                      : "linear-gradient(135deg, rgba(254,226,226,0.9), rgba(255,255,255,0.95))"
                    : cardBg,
                  borderColor: completed
                    ? "#10b981"
                    : lvl.boss
                      ? "rgba(239,68,68,0.55)"
                      : unlocked
                        ? "#6C63FF"
                        : borderCol,
                }}
              >
                <div
                  className="w-13 h-13 rounded-2xl flex items-center justify-center font-black text-lg shrink-0 relative"
                  style={{
                    background: completed
                      ? "linear-gradient(135deg, #10b981, #059669)"
                      : unlocked
                        ? "linear-gradient(135deg, #6C63FF, #EC4899)"
                        : isDark
                          ? "#23213c"
                          : "#e2e8f0",
                    color: unlocked ? "#fff" : textMuted,
                  }}
                >
                  {completed ? "⭐" : lvl.boss ? lvl.boss.emoji : lvl.id}
                  {!unlocked && (
                    <span className="absolute -top-1.5 -right-1.5 text-[10px] bg-neutral-900 rounded-full p-0.5 border border-neutral-700">
                      🔒
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className="text-sm font-black truncate"
                      style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}
                    >
                      {lvl.name}
                    </span>
                    {lvl.boss && (
                      <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-red-600 text-white">
                        BOSS
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] mt-0.5 flex items-center gap-2 flex-wrap" style={{ color: textMuted }}>
                    <span>Goal: <strong className="text-amber-500">{lvl.targetTile}</strong></span>
                    <span>· {lvl.gridSize}×{lvl.gridSize}</span>
                    {lvl.movesLimit && <span>· {lvl.movesLimit} moves</span>}
                    {hazards.length > 0 && <span>· {hazards.join(" ")}</span>}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-black text-amber-500">+{lvl.rewardCoins} 🪙</div>
                  <div className="text-[10px] font-bold mt-0.5" style={{ color: completed ? "#10b981" : textAccent }}>
                    {completed ? "Cleared ✓" : unlocked ? "Play ➔" : "Locked"}
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
