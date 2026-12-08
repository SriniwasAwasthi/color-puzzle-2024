import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { AchievementDef, AchievementRarity } from "../game/achievements";

interface AchievementsModalProps {
  achievements: AchievementDef[];
  progress: Record<string, number>;
  unlockedAt: Record<string, string>;
  onClose: () => void;
}

const RARITY_COLORS: Record<AchievementRarity, { bg: string; text: string; label: string }> = {
  common: { bg: "rgba(148,163,184,0.18)", text: "#94a3b8", label: "Common" },
  rare: { bg: "rgba(59,130,246,0.18)", text: "#3b82f6", label: "Rare" },
  epic: { bg: "rgba(168,85,247,0.2)", text: "#a855f7", label: "Epic" },
  legendary: { bg: "rgba(245,158,11,0.22)", text: "#f59e0b", label: "Legendary" },
};

export function AchievementsModal({
  achievements,
  progress,
  unlockedAt,
  onClose,
}: AchievementsModalProps) {
  const { isDark } = useTheme();
  const [filter, setFilter] = useState<"all" | "unlocked" | "locked">("all");

  const unlockedCount = Object.keys(unlockedAt).length;
  const filtered = achievements.filter((a) => {
    const isUnlocked = Boolean(unlockedAt[a.id]);
    if (filter === "unlocked") return isUnlocked;
    if (filter === "locked") return !isUnlocked;
    return true;
  });

  const panelBg = isDark ? "#16152a" : "#ffffff";
  const borderCol = isDark ? "rgba(100,90,180,0.3)" : "rgba(200,195,230,0.8)";
  const textCol = isDark ? "#c4bcff" : "#4a3fa0";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl p-6 flex flex-col gap-4 max-h-[88vh]"
        style={{
          background: panelBg,
          border: `1.5px solid ${borderCol}`,
          boxShadow: isDark ? "0 20px 50px rgba(0,0,0,0.65)" : "0 20px 50px rgba(100,100,150,0.18)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider" style={{ color: textCol }}>
              🎖️ Achievements ({unlockedCount}/{achievements.length})
            </h3>
            <p className="text-xs opacity-75" style={{ color: isDark ? "#8b82cc" : "#6c63ff" }}>
              Earn permanent badges and bonus coins!
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all hover:scale-110"
            style={{
              background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
              color: isDark ? "#fff" : "#333",
            }}
          >
            ✕
          </button>
        </div>

        {/* Overall Completion Bar */}
        <div className="w-full h-2.5 rounded-full overflow-hidden bg-black/15 dark:bg-white/10 shrink-0">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-500 transition-all duration-300"
            style={{ width: `${(unlockedCount / achievements.length) * 100}%` }}
          />
        </div>

        {/* Filter Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl shrink-0" style={{ background: isDark ? "rgba(0,0,0,0.28)" : "rgba(108,99,255,0.07)" }}>
          {(["all", "unlocked", "locked"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className="py-1.5 rounded-lg text-xs font-black capitalize transition-all"
              style={{
                background: filter === f ? "linear-gradient(135deg, #6C63FF, #EC4899)" : "transparent",
                color: filter === f ? "#fff" : textCol,
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Badges List */}
        <div className="flex flex-col gap-2.5 overflow-y-auto pr-1">
          {filtered.map((a) => {
            const isUnlocked = Boolean(unlockedAt[a.id]);
            const cur = isUnlocked ? a.target : Math.min(a.target, progress[a.id] ?? 0);
            const pct = (cur / a.target) * 100;
            const rar = RARITY_COLORS[a.rarity];

            return (
              <div
                key={a.id}
                className="p-3.5 rounded-2xl border flex items-center gap-3.5 transition-all"
                style={{
                  background: isUnlocked
                    ? isDark
                      ? "linear-gradient(135deg, rgba(108,99,255,0.16), rgba(245,158,11,0.08))"
                      : "linear-gradient(135deg, rgba(108,99,255,0.08), rgba(245,158,11,0.06))"
                    : isDark
                      ? "#1d1b38"
                      : "#fbfbfe",
                  borderColor: isUnlocked
                    ? "rgba(245,158,11,0.45)"
                    : isDark
                      ? "rgba(255,255,255,0.05)"
                      : "rgba(0,0,0,0.04)",
                  opacity: isUnlocked ? 1 : 0.78,
                }}
              >
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0"
                  style={{
                    background: isUnlocked ? "rgba(245,158,11,0.18)" : "rgba(128,128,128,0.12)",
                    filter: isUnlocked ? "none" : "grayscale(0.75)",
                  }}
                >
                  {a.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-black" style={{ color: isDark ? "#e8e4ff" : "#2d2b55" }}>
                      {a.title}
                    </span>
                    <span
                      className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md"
                      style={{ background: rar.bg, color: rar.text }}
                    >
                      {rar.label}
                    </span>
                  </div>
                  <p className="text-[11px] opacity-80 mt-0.5" style={{ color: isDark ? "#a09ab8" : "#6b6490" }}>
                    {a.desc}
                  </p>

                  {a.target > 1 && (
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                        <div className="h-full bg-amber-500 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[10px] font-bold tabular-nums opacity-75">
                        {cur}/{a.target}
                      </span>
                    </div>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-black text-amber-500">+{a.rewardCoins} 🪙</div>
                  <div className="text-[10px] font-bold mt-0.5" style={{ color: isUnlocked ? "#10b981" : "#94a3b8" }}>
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
