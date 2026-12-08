import { CompanionDef } from "../game/companions";
import { useTheme } from "../context/ThemeContext";

interface CompanionWidgetProps {
  companion: CompanionDef;
  charge: number;
  chargeReq: number;
  feverActive: boolean;
  emptyCells: number;
  status: string;
  onUseUltimate: () => void;
  onOpenRoster: () => void;
}

export function CompanionWidget({
  companion,
  charge,
  chargeReq,
  feverActive,
  emptyCells,
  status,
  onUseUltimate,
  onOpenRoster,
}: CompanionWidgetProps) {
  const { isDark } = useTheme();
  const ready = charge >= chargeReq;
  const pct = Math.min(100, (charge / chargeReq) * 100);

  let mood = "Ready!";
  if (status === "won") mood = "Victory! 🎉";
  else if (status === "over") mood = "Next time! 💪";
  else if (ready) mood = "ULTIMATE READY!";
  else if (feverActive) mood = "FEVER HYPE! 🔥";
  else if (emptyCells <= 2) mood = "Tight spot! 😰";
  else mood = `${charge}/${chargeReq} merges`;

  return (
    <div
      className="w-full max-w-md mb-2.5 sm:mb-3 px-3 sm:px-3.5 py-2 sm:py-2.5 rounded-2xl flex items-center gap-2.5 sm:gap-3"
      style={{
        background: ready
          ? `linear-gradient(135deg, ${companion.accent}33, rgba(245,158,11,0.2))`
          : isDark
            ? "rgba(26,25,48,0.9)"
            : "rgba(255,255,255,0.88)",
        border: `1.5px solid ${
          ready ? companion.accent : isDark ? "rgba(80,74,150,0.35)" : "rgba(200,195,230,0.7)"
        }`,
      }}
    >
      <button
        onClick={ready ? onUseUltimate : onOpenRoster}
        title={ready ? `Activate ${companion.ultimateName}!` : "Switch Companion"}
        className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 transition-all ${
          ready ? "animate-bounce hover:scale-110 cursor-pointer shadow-lg" : "hover:scale-105"
        }`}
        style={{
          background: `${companion.accent}22`,
          border: `1.5px solid ${companion.accent}66`,
        }}
      >
        {companion.emoji}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-black truncate" style={{ color: isDark ? "#e8e4ff" : "#2d2b55" }}>
            {companion.name}{" "}
            <span className="text-[10px] font-bold opacity-70" style={{ color: companion.accent }}>
              · {mood}
            </span>
          </div>
          <button
            onClick={onOpenRoster}
            className="text-[10px] font-bold underline opacity-75 hover:opacity-100 shrink-0"
            style={{ color: isDark ? "#c4bcff" : "#4a3fa0" }}
          >
            Roster
          </button>
        </div>

        <div className="w-full h-1.5 rounded-full bg-black/15 dark:bg-white/10 mt-1.5 overflow-hidden">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${pct}%`,
              background: ready
                ? "linear-gradient(90deg, #f59e0b, #ec4899)"
                : companion.accent,
            }}
          />
        </div>
      </div>

      {ready && (
        <button
          onClick={onUseUltimate}
          className="px-3 py-1.5 rounded-xl text-[10px] font-black uppercase text-white shrink-0 transition-all hover:scale-105 active:scale-95 shadow"
          style={{ background: `linear-gradient(135deg, ${companion.accent}, #f59e0b)` }}
        >
          ⚡ {companion.ultimateName}
        </button>
      )}
    </div>
  );
}
