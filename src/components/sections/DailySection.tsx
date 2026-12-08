import { useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import { Quest, ALL_CLEAR_BONUS } from "../../hooks/useQuests";
import { AchievementDef, AchievementRarity } from "../../game/achievements";
import { DailyRecord } from "../../hooks/useDailyChallenge";
import { getDailyDateKey } from "../../utils/seededRandom";

interface DailySectionProps {
  dailyRecord: DailyRecord | null;
  dailyDone: boolean;
  dailyStreak: number;
  showDailyGhost: boolean;
  onToggleDailyGhost: () => void;
  onPlayDaily: () => void;
  isDailyBoxReady: boolean;
  onOpenDailyBox: () => void;
  quests: Quest[];
  bonusClaimed: boolean;
  allClaimed: boolean;
  onClaimQuest: (id: string) => void;
  onClaimAllBonus: () => void;
  onRerollQuests: () => void;
  achievements: AchievementDef[];
  achProgress: Record<string, number>;
  achUnlockedAt: Record<string, string>;
}

const RARITY_COLORS: Record<AchievementRarity, { bg: string; text: string; label: string }> = {
  common: { bg: "rgba(148,163,184,0.18)", text: "#94a3b8", label: "Common" },
  rare: { bg: "rgba(59,130,246,0.18)", text: "#3b82f6", label: "Rare" },
  epic: { bg: "rgba(168,85,247,0.2)", text: "#a855f7", label: "Epic" },
  legendary: { bg: "rgba(245,158,11,0.22)", text: "#f59e0b", label: "Legendary" },
};

export function DailySection({
  dailyRecord,
  dailyDone,
  dailyStreak,
  showDailyGhost,
  onToggleDailyGhost,
  onPlayDaily,
  isDailyBoxReady,
  onOpenDailyBox,
  quests,
  bonusClaimed,
  allClaimed,
  onClaimQuest,
  onClaimAllBonus,
  onRerollQuests,
  achievements,
  achProgress,
  achUnlockedAt,
}: DailySectionProps) {
  const { isDark } = useTheme();
  const [achFilter, setAchFilter] = useState<"all" | "unlocked" | "locked">("all");

  const unlockedCount = Object.keys(achUnlockedAt).length;
  const filteredAch = achievements.filter((a) => {
    const isUnlocked = Boolean(achUnlockedAt[a.id]);
    if (achFilter === "unlocked") return isUnlocked;
    if (achFilter === "locked") return !isUnlocked;
    return true;
  });

  const cardBg = isDark ? "rgba(26, 25, 48, 0.9)" : "rgba(255, 255, 255, 0.92)";
  const borderCol = isDark ? "rgba(108, 99, 255, 0.28)" : "rgba(200, 195, 230, 0.75)";
  const textAccent = isDark ? "#c4bcff" : "#4a3fa0";
  const textMuted = isDark ? "#7d74a8" : "#8b83b0";

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-3.5 sm:py-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-16 flex flex-col gap-3.5 sm:gap-6 animate-fade-in">
      {/* Today's Seeded Daily Challenge Card */}
      <div
        className="rounded-3xl p-4 sm:p-6 border flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4"
        style={{
          background: isDark
            ? "linear-gradient(135deg, rgba(245,158,11,0.14), rgba(26,25,48,0.94))"
            : "linear-gradient(135deg, rgba(254,243,199,0.7), rgba(255,255,255,0.95))",
          borderColor: "rgba(245,158,11,0.45)",
        }}
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-amber-500">
              📅 Daily · {getDailyDateKey().replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3")}
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-orange-500/20 text-orange-400">
              🔥 Streak: {dailyStreak}d
            </span>
          </div>
          <h2
            className="text-xl sm:text-3xl font-black tracking-tight mt-0.5 sm:mt-1"
            style={{ color: isDark ? "#fff" : "#1e1b4b" }}
          >
            Daily Challenge & Rewards
          </h2>
          <p className="text-[11px] sm:text-xs mt-0.5 sm:mt-1" style={{ color: textMuted }}>
            {dailyDone
              ? `Completed today! Score: ${dailyRecord?.score.toLocaleString()} · Moves: ${dailyRecord?.moves} · Top: ${dailyRecord?.highestTile}`
              : "Same daily seeded board for everyone. Race the AI Rival Ghost!"}
          </p>
        </div>

        <div className="grid grid-cols-[auto_1fr] sm:flex items-center gap-2 shrink-0">
          <button
            onClick={onToggleDailyGhost}
            className="px-3.5 py-2 sm:py-2.5 rounded-xl text-xs font-black border active:scale-95"
            style={{
              background: showDailyGhost ? "rgba(108,99,255,0.2)" : "transparent",
              borderColor: borderCol,
              color: textAccent,
            }}
          >
            👻 Ghost {showDailyGhost ? "ON" : "OFF"}
          </button>
          <button
            onClick={onPlayDaily}
            className="px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs font-black text-black shadow-lg transition-all hover:scale-105 active:scale-95"
            style={{ background: "linear-gradient(135deg, #ffd700, #f59e0b)" }}
          >
            {dailyDone ? "View Daily Board" : "▶ Play Today's Daily"}
          </button>
        </div>
      </div>

      {/* Daily Mystery Box + Streak Summary & 3-Tier Daily Quests */}
      <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.4fr] gap-3.5 sm:gap-5 items-stretch">
        <div className="flex flex-col gap-3 sm:gap-4">
          {/* Daily Free Box */}
          <div
            className="rounded-3xl p-4 sm:p-5 border flex flex-col gap-2.5 sm:gap-3.5"
            style={{
              background: isDailyBoxReady
                ? "linear-gradient(135deg, rgba(236,72,153,0.18), rgba(245,158,11,0.15))"
                : cardBg,
              borderColor: isDailyBoxReady ? "#f59e0b" : borderCol,
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <span className={`text-3xl sm:text-4xl shrink-0 ${isDailyBoxReady ? "animate-bounce" : "opacity-60"}`}>🎁</span>
                <div className="min-w-0">
                  <div className="text-sm font-black truncate" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                    Daily Mystery Box
                  </div>
                  <div className="text-[11px]" style={{ color: textMuted }}>
                    {isDailyBoxReady ? "Free daily crate ready!" : "Already claimed today"}
                  </div>
                </div>
              </div>
              <button
                disabled={!isDailyBoxReady}
                onClick={onOpenDailyBox}
                className="lg:hidden px-3.5 py-2 rounded-xl text-[11px] font-black text-white disabled:opacity-35 shrink-0 active:scale-95"
                style={{ background: "linear-gradient(135deg, #f59e0b, #ec4899)" }}
              >
                {isDailyBoxReady ? "Open 🎁" : "Claimed ✓"}
              </button>
            </div>
            <p className="hidden sm:block text-xs leading-relaxed" style={{ color: textMuted }}>
              Contains coins, Hammer/Swapper/Thaw tools, and a chance at Mythic Skins or Particle FX!
            </p>
            <button
              disabled={!isDailyBoxReady}
              onClick={onOpenDailyBox}
              className="hidden lg:block w-full py-2.5 rounded-xl text-xs font-black text-white disabled:opacity-35 transition-all hover:scale-[1.02]"
              style={{ background: "linear-gradient(135deg, #f59e0b, #ec4899)" }}
            >
              {isDailyBoxReady ? "🎁 Open Daily Box" : "Claimed Today ✓"}
            </button>
          </div>

          {/* Daily Streak & All-Clear Status Card */}
          <div
            className="rounded-3xl p-4 sm:p-5 border flex-1 flex flex-col justify-between gap-2.5 sm:gap-3"
            style={{ background: cardBg, borderColor: borderCol }}
          >
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 sm:p-3 rounded-2xl border text-center" style={{ background: isDark ? "rgba(0,0,0,0.22)" : "rgba(108,99,255,0.04)", borderColor: borderCol }}>
                <div className="text-[10px] font-bold uppercase" style={{ color: textMuted }}>
                  Daily Streak
                </div>
                <div className="text-base sm:text-lg font-black text-orange-400 mt-0.5">
                  🔥 {dailyStreak}d
                </div>
              </div>
              <div className="p-2.5 sm:p-3 rounded-2xl border text-center" style={{ background: isDark ? "rgba(0,0,0,0.22)" : "rgba(108,99,255,0.04)", borderColor: borderCol }}>
                <div className="text-[10px] font-bold uppercase" style={{ color: textMuted }}>
                  All-Clear Bonus
                </div>
                <div className="text-base sm:text-lg font-black text-amber-500 mt-0.5">
                  +{ALL_CLEAR_BONUS} 🪙
                </div>
              </div>
            </div>

            <p className="text-[11px] leading-relaxed" style={{ color: textMuted }}>
              Claim all 3 daily quests for +{ALL_CLEAR_BONUS} 🪙! Winning today&apos;s Daily drops a Victory Box.
            </p>
          </div>
        </div>

        {/* 3-Tier Daily Quests */}
        <div
          className="rounded-3xl p-5 border flex flex-col gap-3"
          style={{ background: cardBg, borderColor: borderCol }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-amber-500">
              🎯 Daily Quests ({quests.filter((q) => q.claimed).length}/{quests.length})
            </span>
            <div className="flex items-center gap-2">
              {quests.some((q) => !q.completed && !q.claimed) && (
                <button
                  onClick={onRerollQuests}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold"
                  style={{ background: "rgba(108,99,255,0.18)", color: textAccent }}
                >
                  🔄 Reroll
                </button>
              )}
              {allClaimed && !bonusClaimed && (
                <button
                  onClick={onClaimAllBonus}
                  className="px-3 py-1 bg-gradient-to-r from-amber-500 to-pink-500 text-white text-[10px] font-black uppercase rounded-lg animate-bounce"
                >
                  🎁 +{ALL_CLEAR_BONUS} 🪙
                </button>
              )}
              {bonusClaimed && (
                <span className="text-[10px] font-black text-emerald-500 uppercase">
                  All-Clear Bonus ✓
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            {quests.map((q) => {
              const tierColors =
                q.tier === "easy"
                  ? { bg: "rgba(16,185,129,0.15)", text: "#10b981", label: "Easy" }
                  : q.tier === "medium"
                    ? { bg: "rgba(59,130,246,0.15)", text: "#3b82f6", label: "Medium" }
                    : { bg: "rgba(236,72,153,0.15)", text: "#ec4899", label: "Hard" };
              return (
                <div
                  key={q.id}
                  className="p-3 rounded-2xl border flex flex-col gap-1.5"
                  style={{
                    background: isDark ? "rgba(0,0,0,0.22)" : "rgba(108,99,255,0.03)",
                    borderColor: q.completed && !q.claimed ? "#f59e0b" : borderCol,
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md shrink-0"
                        style={{ background: tierColors.bg, color: tierColors.text }}
                      >
                        {tierColors.label}
                      </span>
                      <span className="text-xs font-bold truncate" style={{ color: isDark ? "#e8e4ff" : "#2d2b55" }}>
                        {q.text}
                      </span>
                    </div>
                    {q.completed && !q.claimed ? (
                      <button
                        onClick={() => onClaimQuest(q.id)}
                        className="px-2.5 py-1 bg-amber-500 text-white text-[10px] font-black uppercase rounded-lg animate-bounce shrink-0"
                      >
                        Claim 🪙{q.reward}
                      </button>
                    ) : q.claimed ? (
                      <span className="text-[10px] font-black text-emerald-500 uppercase shrink-0">
                        Claimed ✓
                      </span>
                    ) : (
                      <span className="text-[10px] font-black text-amber-500 shrink-0">🪙{q.reward}</span>
                    )}
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-black/20 dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all"
                      style={{ width: `${Math.min(100, (q.current / q.target) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px]" style={{ color: textMuted }}>
                    <span>{q.current.toLocaleString()} / {q.target.toLocaleString()}</span>
                    <span>{Math.round((q.current / q.target) * 100)}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 81 Achievements Showcase */}
      <div className="rounded-3xl p-5 border flex flex-col gap-4" style={{ background: cardBg, borderColor: borderCol }}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-black uppercase tracking-wider" style={{ color: textAccent }}>
              🎖️ Achievements ({unlockedCount}/{achievements.length})
            </h3>
            <p className="text-[11px]" style={{ color: textMuted }}>
              Every 5th unlocked achievement also drops a bonus Mystery Box!
            </p>
          </div>

          <div className="flex gap-1.5">
            {(["all", "unlocked", "locked"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setAchFilter(f)}
                className="px-3 py-1.5 rounded-xl text-xs font-black capitalize"
                style={{
                  background:
                    achFilter === f ? "linear-gradient(135deg, #6C63FF, #EC4899)" : "rgba(128,128,128,0.12)",
                  color: achFilter === f ? "#fff" : textAccent,
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="w-full h-2 rounded-full bg-black/20 dark:bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-500 transition-all"
            style={{ width: `${(unlockedCount / achievements.length) * 100}%` }}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto pr-1">
          {filteredAch.map((a) => {
            const isUnlocked = Boolean(achUnlockedAt[a.id]);
            const cur = isUnlocked ? a.target : Math.min(a.target, achProgress[a.id] ?? 0);
            const pct = (cur / a.target) * 100;
            const rar = RARITY_COLORS[a.rarity];

            return (
              <div
                key={a.id}
                className="p-3.5 rounded-2xl border flex items-center gap-3"
                style={{
                  background: isUnlocked
                    ? "linear-gradient(135deg, rgba(108,99,255,0.15), rgba(245,158,11,0.08))"
                    : isDark
                      ? "rgba(15,14,34,0.7)"
                      : "#fbfbfe",
                  borderColor: isUnlocked ? "rgba(245,158,11,0.45)" : borderCol,
                  opacity: isUnlocked ? 1 : 0.78,
                }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl shrink-0"
                  style={{
                    background: isUnlocked ? "rgba(245,158,11,0.18)" : "rgba(128,128,128,0.12)",
                    filter: isUnlocked ? "none" : "grayscale(0.75)",
                  }}
                >
                  {a.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-black" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                      {a.title}
                    </span>
                    <span
                      className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded"
                      style={{ background: rar.bg, color: rar.text }}
                    >
                      {rar.label}
                    </span>
                  </div>
                  <p className="text-[11px] mt-0.5" style={{ color: textMuted }}>
                    {a.desc}
                  </p>
                  {a.target > 1 && (
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex-1 h-1 rounded-full bg-black/20 dark:bg-white/10 overflow-hidden">
                        <div className="h-full bg-amber-500" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[9px] font-bold tabular-nums" style={{ color: textMuted }}>
                        {cur}/{a.target}
                      </span>
                    </div>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] font-black text-amber-500">+{a.rewardCoins} 🪙</div>
                  <div className="text-[9px] font-bold" style={{ color: isUnlocked ? "#10b981" : textMuted }}>
                    {isUnlocked ? "Unlocked ✓" : "Locked"}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
