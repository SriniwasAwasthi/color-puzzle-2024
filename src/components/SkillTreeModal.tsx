import { SkillLevels, SkillNodeDef, SkillNodeId } from "../game/skillTree";
import { useTheme } from "../context/ThemeContext";

interface SkillTreeModalProps {
  nodes: SkillNodeDef[];
  levels: SkillLevels;
  coins: number;
  onUpgrade: (id: SkillNodeId) => boolean;
  onClose: () => void;
}

export function SkillTreeModal({
  nodes,
  levels,
  coins,
  onUpgrade,
  onClose,
}: SkillTreeModalProps) {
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
        className="w-full max-w-lg rounded-3xl p-6 flex flex-col gap-4 max-h-[88vh] overflow-y-auto"
        style={{ background: panelBg, border: `1.5px solid ${borderCol}` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider" style={{ color: textCol }}>
              🧬 Skill Tree Lab
            </h3>
            <p className="text-xs opacity-75" style={{ color: isDark ? "#8b82cc" : "#6c63ff" }}>
              Permanent upgrades that persist across every game mode!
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

        <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-black/15 dark:bg-black/30">
          <span className="text-xs font-bold opacity-75" style={{ color: textCol }}>
            Available Coins
          </span>
          <span className="text-base font-black text-amber-500">🪙 {coins.toLocaleString()}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {nodes.map((node) => {
            const lv = levels[node.id] || 0;
            const maxed = lv >= node.maxLevel;
            const nextCost = maxed ? 0 : node.costs[lv];
            const canAfford = !maxed && coins >= nextCost;

            return (
              <div
                key={node.id}
                className="p-3.5 rounded-2xl border flex flex-col justify-between gap-2.5"
                style={{
                  background: isDark ? "#1d1b38" : "#fbfbfe",
                  borderColor: maxed ? "#10b981" : borderCol,
                }}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black flex items-center gap-1.5" style={{ color: isDark ? "#e8e4ff" : "#2d2b55" }}>
                      <span className="text-lg">{node.icon}</span>
                      {node.name}
                    </span>
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400">
                      Lv {lv}/{node.maxLevel}
                    </span>
                  </div>
                  <p className="text-[11px] opacity-80 mt-1" style={{ color: isDark ? "#a09ab8" : "#6b6490" }}>
                    {node.desc}
                  </p>
                  <p className="text-[10px] font-bold text-emerald-500 mt-1">
                    {node.effectPerLevel}
                  </p>
                </div>

                {/* Level Pips */}
                <div className="flex items-center gap-1">
                  {Array.from({ length: node.maxLevel }).map((_, idx) => (
                    <div
                      key={idx}
                      className="flex-1 h-1.5 rounded-full"
                      style={{
                        background: idx < lv ? "#10b981" : isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)",
                      }}
                    />
                  ))}
                </div>

                <button
                  disabled={maxed || !canAfford}
                  onClick={() => onUpgrade(node.id)}
                  className="w-full py-2 rounded-xl text-xs font-black text-white transition-all hover:scale-[1.02] disabled:opacity-35"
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
