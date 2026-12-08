import { MysteryBoxItem, MysteryBoxReward } from "../game/mysteryBox";
import { useTheme } from "../context/ThemeContext";

interface MysteryBoxModalProps {
  isDailyReady: boolean;
  queuedBoxes: MysteryBoxItem[];
  totalOpened: number;
  lastReward: { box: MysteryBoxItem; reward: MysteryBoxReward } | null;
  onOpenDaily: () => void;
  onOpenQueued: (id: string) => void;
  onClearLastReward: () => void;
  onClose: () => void;
}

const RARITY_STYLE: Record<string, { bg: string; border: string; text: string }> = {
  Common: { bg: "rgba(148,163,184,0.15)", border: "#94a3b8", text: "#94a3b8" },
  Rare: { bg: "rgba(59,130,246,0.18)", border: "#3b82f6", text: "#3b82f6" },
  Epic: { bg: "rgba(168,85,247,0.2)", border: "#a855f7", text: "#a855f7" },
  Mythic: { bg: "rgba(245,158,11,0.22)", border: "#f59e0b", text: "#f59e0b" },
};

export function MysteryBoxModal({
  isDailyReady,
  queuedBoxes,
  totalOpened,
  lastReward,
  onOpenDaily,
  onOpenQueued,
  onClearLastReward,
  onClose,
}: MysteryBoxModalProps) {
  const { isDark } = useTheme();
  const panelBg = isDark ? "#16152a" : "#ffffff";
  const borderCol = isDark ? "rgba(100,90,180,0.3)" : "rgba(200,195,230,0.8)";
  const textCol = isDark ? "#c4bcff" : "#4a3fa0";

  return (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl p-6 flex flex-col gap-4 max-h-[88vh] overflow-y-auto"
        style={{ background: panelBg, border: `1.5px solid ${borderCol}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider" style={{ color: textCol }}>
              🎁 Mystery Vault
            </h3>
            <p className="text-xs opacity-75" style={{ color: isDark ? "#8b82cc" : "#6c63ff" }}>
              Opened: {totalOpened} · Earn boxes from Daily login, Wins, Bosses & Achievements!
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

        {/* Newly Opened Loot Reveal Banner */}
        {lastReward && (
          <div
            className="p-4 rounded-2xl text-center flex flex-col items-center gap-2 border-2 animate-fade-in"
            style={{
              background: RARITY_STYLE[lastReward.reward.rarity].bg,
              borderColor: RARITY_STYLE[lastReward.reward.rarity].border,
            }}
          >
            <div className="text-4xl animate-bounce">{lastReward.box.icon}</div>
            <div
              className="text-xs font-black uppercase tracking-widest"
              style={{ color: RARITY_STYLE[lastReward.reward.rarity].text }}
            >
              {lastReward.reward.rarity} Loot Unlocked!
            </div>
            <div className="text-sm font-black" style={{ color: isDark ? "#fff" : "#1e1b4b" }}>
              {lastReward.reward.summary}
            </div>
            <button
              onClick={onClearLastReward}
              className="mt-1 px-3 py-1 rounded-lg text-[10px] font-bold bg-black/15 dark:bg-white/10"
              style={{ color: textCol }}
            >
              Awesome!
            </button>
          </div>
        )}

        {/* Daily Free Mystery Box */}
        <div
          className="p-4 rounded-2xl border flex items-center justify-between gap-3"
          style={{
            background: isDailyReady
              ? "linear-gradient(135deg, rgba(245,158,11,0.16), rgba(236,72,153,0.12))"
              : isDark
                ? "#1d1b38"
                : "#fbfbfe",
            borderColor: isDailyReady ? "#f59e0b" : borderCol,
          }}
        >
          <div className="flex items-center gap-3">
            <span className={`text-3xl ${isDailyReady ? "animate-bounce" : "opacity-50"}`}>🎁</span>
            <div>
              <div className="text-sm font-black" style={{ color: isDark ? "#e8e4ff" : "#2d2b55" }}>
                Daily Mystery Box
              </div>
              <div className="text-[11px] opacity-75" style={{ color: isDark ? "#a09ab8" : "#6b6490" }}>
                {isDailyReady ? "Free daily crate ready to claim!" : "Claimed today — come back tomorrow!"}
              </div>
            </div>
          </div>
          <button
            disabled={!isDailyReady}
            onClick={onOpenDaily}
            className="px-4 py-2 rounded-xl text-xs font-black text-white shrink-0 disabled:opacity-35"
            style={{ background: "linear-gradient(135deg, #f59e0b, #ec4899)" }}
          >
            {isDailyReady ? "Open!" : "Claimed ✓"}
          </button>
        </div>

        {/* Earned / Queued Mystery Boxes */}
        <div className="flex flex-col gap-2.5">
          <div className="text-xs font-black uppercase tracking-wider opacity-75" style={{ color: textCol }}>
            Earned Boxes ({queuedBoxes.length})
          </div>
          {queuedBoxes.length === 0 ? (
            <div className="py-6 text-center text-xs opacity-60" style={{ color: textCol }}>
              Win matches, defeat Campaign Bosses, or unlock every 5th Achievement to earn Mystery Boxes!
            </div>
          ) : (
            queuedBoxes.map((box) => (
              <div
                key={box.id}
                className="p-3.5 rounded-2xl border flex items-center justify-between gap-3"
                style={{
                  background: isDark ? "#1d1b38" : "#fbfbfe",
                  borderColor: borderCol,
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0">{box.icon}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-black truncate" style={{ color: isDark ? "#e8e4ff" : "#2d2b55" }}>
                      {box.title}
                    </div>
                    <div className="text-[10px] opacity-75 truncate" style={{ color: isDark ? "#a09ab8" : "#6b6490" }}>
                      {box.subtitle}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => onOpenQueued(box.id)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-black text-white shrink-0 transition-all hover:scale-105"
                  style={{ background: "linear-gradient(135deg, #6C63FF, #EC4899)" }}
                >
                  Open 🎁
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
