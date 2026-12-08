import { BossRuntimeState } from "../hooks/useGame";
import { useTheme } from "../context/ThemeContext";

interface BossHudProps {
  boss: BossRuntimeState;
}

export function BossHud({ boss }: BossHudProps) {
  const { isDark } = useTheme();
  const hpPct = Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100));

  const abilityLabel =
    boss.ability === "freeze"
      ? "Freezes targeted cell"
      : boss.ability === "obstacle"
        ? "Drops obsidian rock"
        : "Plants countdown bomb";

  return (
    <div
      className="w-full max-w-md mb-3 px-4 py-3 rounded-2xl flex flex-col gap-2 shrink-0"
      style={{
        background: isDark
          ? "linear-gradient(135deg, rgba(127,29,29,0.35), rgba(30,27,75,0.85))"
          : "linear-gradient(135deg, rgba(254,226,226,0.9), rgba(255,255,255,0.95))",
        border: `1.5px solid ${isDark ? "rgba(239,68,68,0.45)" : "rgba(239,68,68,0.35)"}`,
        boxShadow: "0 4px 18px rgba(239,68,68,0.18)",
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-2xl filter drop-shadow">{boss.emoji}</span>
          <div className="min-w-0">
            <div className="text-xs font-black uppercase tracking-wider text-red-500 flex items-center gap-1.5 flex-wrap">
              <span>{boss.name}</span>
              {boss.lastDamage > 0 && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${boss.lastWasCrit ? "bg-amber-500/25 text-amber-400" : "bg-red-500/20 text-red-400"}`}>
                  {boss.lastWasCrit ? "🎯 3x CRIT! " : ""}-{boss.lastDamage} HP
                </span>
              )}
            </div>
            <div className="text-[10px] font-semibold opacity-80" style={{ color: isDark ? "#fca5a5" : "#991b1b" }}>
              {boss.dialogue ? `"${boss.dialogue}"` : `${boss.title} · Hit 🎯 Weak-Point for 3x dmg!`}
            </div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className="text-xs font-black tabular-nums text-red-500">
            {boss.hp.toLocaleString()} / {boss.maxHp.toLocaleString()}
          </div>
          <div
            className="text-[10px] font-bold"
            style={{ color: boss.movesUntilAttack <= 2 ? "#ef4444" : isDark ? "#fca5a5" : "#b91c1c" }}
          >
            ⚠️ {abilityLabel} in {boss.movesUntilAttack} move{boss.movesUntilAttack === 1 ? "" : "s"}
          </div>
        </div>
      </div>

      {/* HP Bar */}
      <div className="w-full h-2.5 rounded-full overflow-hidden bg-black/20 dark:bg-black/50">
        <div
          className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-amber-400 transition-all duration-300"
          style={{ width: `${hpPct}%` }}
        />
      </div>
    </div>
  );
}
