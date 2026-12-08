import { CompanionDef, CompanionId } from "../game/companions";
import { useTheme } from "../context/ThemeContext";

interface CompanionsModalProps {
  companions: CompanionDef[];
  unlocked: CompanionId[];
  activeId: CompanionId;
  coins: number;
  onBuyOrEquip: (id: CompanionId) => boolean;
  onClose: () => void;
}

export function CompanionsModal({
  companions,
  unlocked,
  activeId,
  coins,
  onBuyOrEquip,
  onClose,
}: CompanionsModalProps) {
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
              🦊 Grid Companions
            </h3>
            <p className="text-xs opacity-75" style={{ color: isDark ? "#8b82cc" : "#6c63ff" }}>
              Adopt a spirit partner with a chargeable Ultimate Skill!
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

        <div className="flex flex-col gap-3">
          {companions.map((c) => {
            const isOwned = unlocked.includes(c.id);
            const isEquipped = activeId === c.id;
            const canAfford = coins >= c.price;

            return (
              <div
                key={c.id}
                className="p-4 rounded-2xl border flex items-center gap-3.5"
                style={{
                  background: isDark ? "#1d1b38" : "#fbfbfe",
                  borderColor: isEquipped ? c.accent : borderCol,
                }}
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0"
                  style={{ background: `${c.accent}22`, border: `1.5px solid ${c.accent}55` }}
                >
                  {c.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-black" style={{ color: isDark ? "#e8e4ff" : "#2d2b55" }}>
                    {c.name}{" "}
                    <span className="text-[10px] font-bold" style={{ color: c.accent }}>
                      · {c.title}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold mt-0.5 text-amber-500">
                    ⚡ {c.ultimateName}
                  </div>
                  <p className="text-[11px] opacity-80 leading-snug" style={{ color: isDark ? "#a09ab8" : "#6b6490" }}>
                    {c.ultimateDesc}
                  </p>
                </div>
                <button
                  disabled={!isOwned && !canAfford}
                  onClick={() => onBuyOrEquip(c.id)}
                  className="px-3.5 py-2 rounded-xl text-xs font-black text-white shrink-0 disabled:opacity-30"
                  style={{
                    background: isEquipped
                      ? "linear-gradient(135deg, #10b981, #059669)"
                      : isOwned
                        ? "linear-gradient(135deg, #6C63FF, #4f46e5)"
                        : "linear-gradient(135deg, #ffd700, #f59e0b)",
                  }}
                >
                  {isEquipped ? "Active ✓" : isOwned ? "Equip" : `🪙 ${c.price}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
