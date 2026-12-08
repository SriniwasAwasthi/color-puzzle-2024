import { SkillLevels, SkillModifiers, SkillNodeDef, SkillNodeId } from "../../game/skillTree";
import { useTheme } from "../../context/ThemeContext";

interface SkillsSectionProps {
  nodes: SkillNodeDef[];
  levels: SkillLevels;
  modifiers: SkillModifiers;
  coins: number;
  onUpgradeSkill: (id: SkillNodeId) => boolean;
}

export function SkillsSection({
  nodes,
  levels,
  modifiers,
  coins,
  onUpgradeSkill,
}: SkillsSectionProps) {
  const { isDark } = useTheme();

  const cardBg = isDark ? "rgba(26, 25, 48, 0.9)" : "rgba(255, 255, 255, 0.92)";
  const borderCol = isDark ? "rgba(108, 99, 255, 0.28)" : "rgba(200, 195, 230, 0.75)";
  const textAccent = isDark ? "#c4bcff" : "#4a3fa0";
  const textMuted = isDark ? "#7d74a8" : "#8b83b0";

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-3.5 sm:py-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-16 flex flex-col gap-3.5 sm:gap-6 animate-fade-in">
      {/* Header */}
      <div
        className="rounded-3xl p-4 sm:p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
        style={{ background: cardBg, borderColor: borderCol }}
      >
        <div className="flex items-start justify-between gap-2 sm:block">
          <div className="min-w-0">
            <div className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-indigo-400">
              Meta-Progression
            </div>
            <h2
              className="text-xl sm:text-3xl font-black tracking-tight mt-0.5"
              style={{
                background: "linear-gradient(135deg, #3b82f6 0%, #6C63FF 50%, #EC4899 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Skills & Abilities Lab
            </h2>
            <p className="text-[11px] sm:text-xs mt-0.5 sm:mt-1" style={{ color: textMuted }}>
              Invest coins into permanent passive upgrades across every mode.
            </p>
          </div>

          <div
            className="sm:hidden px-3 py-1.5 rounded-xl border flex items-center gap-1.5 shrink-0"
            style={{
              background: isDark ? "rgba(245,158,11,0.12)" : "rgba(245,158,11,0.08)",
              borderColor: "rgba(245,158,11,0.35)",
            }}
          >
            <span className="text-base">🪙</span>
            <span className="text-sm font-black text-amber-500 tabular-nums">
              {coins.toLocaleString()}
            </span>
          </div>
        </div>

        <div
          className="hidden sm:flex px-4 py-3 rounded-2xl border items-center gap-2.5 shrink-0"
          style={{
            background: isDark ? "rgba(245,158,11,0.12)" : "rgba(245,158,11,0.08)",
            borderColor: "rgba(245,158,11,0.35)",
          }}
        >
          <span className="text-2xl">🪙</span>
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-500">
              Coins
            </div>
            <div className="text-xl font-black text-amber-500 tabular-nums">
              {coins.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Active Stat Bonuses Summary */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
        {[
          { label: "Undo Vault", val: `${modifiers.undoLimit} moves` },
          { label: "4-Tile Rate", val: `${Math.round(modifiers.fourTileChance * 100)}%` },
          { label: "Bomb Fuse", val: `${modifiers.bombStartTurns} turns` },
          { label: "Fever Bonus", val: `+${modifiers.feverExtraTurns} turns` },
          { label: "Spirit Cost", val: `${modifiers.companionChargeReq} merges` },
          { label: "Loot Bonus", val: `${Math.round(modifiers.mysteryCoinMult * 100)}%` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="p-2 sm:p-3 rounded-2xl border text-center"
            style={{ background: cardBg, borderColor: borderCol }}
          >
            <div className="text-[9px] sm:text-[10px] font-bold uppercase opacity-70 truncate" style={{ color: textMuted }}>
              {stat.label}
            </div>
            <div className="text-xs sm:text-sm font-black mt-0.5 text-emerald-400">{stat.val}</div>
          </div>
        ))}
      </div>

      {/* Permanent Skill Tree Grid */}
      <div>
        <h3 className="text-xs font-black uppercase tracking-widest mb-3" style={{ color: textAccent }}>
          🧬 Permanent Skill Tree
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {nodes.map((node) => {
            const lv = levels[node.id] || 0;
            const maxed = lv >= node.maxLevel;
            const nextCost = maxed ? 0 : node.costs[lv];
            const canAfford = !maxed && coins >= nextCost;

            return (
              <div
                key={node.id}
                className="p-4 rounded-3xl border flex flex-col justify-between gap-3"
                style={{
                  background: cardBg,
                  borderColor: maxed ? "#10b981" : borderCol,
                }}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-base font-black flex items-center gap-2" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                      <span className="text-2xl">{node.icon}</span>
                      {node.name}
                    </span>
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-400">
                      Lv {lv}/{node.maxLevel}
                    </span>
                  </div>
                  <p className="text-xs mt-1.5 leading-relaxed" style={{ color: textMuted }}>
                    {node.desc}
                  </p>
                  <p className="text-[11px] font-bold text-emerald-400 mt-1.5">
                    {node.effectPerLevel}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: node.maxLevel }).map((_, idx) => (
                    <div
                      key={idx}
                      className="flex-1 h-2 rounded-full"
                      style={{
                        background:
                          idx < lv
                            ? "linear-gradient(90deg, #10b981, #34d399)"
                            : isDark
                              ? "rgba(255,255,255,0.1)"
                              : "rgba(0,0,0,0.08)",
                      }}
                    />
                  ))}
                </div>

                <button
                  disabled={maxed || !canAfford}
                  onClick={() => onUpgradeSkill(node.id)}
                  className="w-full py-2.5 rounded-xl text-xs font-black text-white transition-all hover:scale-[1.02] disabled:opacity-35"
                  style={{
                    background: maxed
                      ? "linear-gradient(135deg, #10b981, #059669)"
                      : "linear-gradient(135deg, #6C63FF, #EC4899)",
                  }}
                >
                  {maxed ? "MAXED ✓" : `Upgrade · 🪙 ${nextCost}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
