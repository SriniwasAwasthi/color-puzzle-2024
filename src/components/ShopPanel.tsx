import { useState } from "react";
import { useTheme } from "../context/ThemeContext";
import {
  TILE_SKINS,
  PARTICLE_THEMES,
  TileSkinId,
  ParticleThemeId,
} from "../game/cosmetics";

interface ShopPanelProps {
  coins: number;
  powerups: {
    hammer: number;
    swapper: number;
    thaw: number;
  };
  buyPowerup: (type: "hammer" | "swapper" | "thaw", price: number) => boolean;
  activeSkin: TileSkinId;
  unlockedSkins: TileSkinId[];
  onBuyOrEquipSkin: (id: TileSkinId) => boolean;
  activeParticle: ParticleThemeId;
  unlockedParticles: ParticleThemeId[];
  onBuyOrEquipParticle: (id: ParticleThemeId) => boolean;
  onClose: () => void;
}

export function ShopPanel({
  coins,
  powerups,
  buyPowerup,
  activeSkin,
  unlockedSkins,
  onBuyOrEquipSkin,
  activeParticle,
  unlockedParticles,
  onBuyOrEquipParticle,
  onClose,
}: ShopPanelProps) {
  const { isDark } = useTheme();
  const [tab, setTab] = useState<"powerups" | "skins" | "particles">("powerups");

  const items = [
    {
      id: "hammer" as const,
      name: "Sledge Hammer",
      desc: "Smash and remove any single normal tile on the board.",
      price: 150,
      icon: "🔨",
      owned: powerups.hammer,
    },
    {
      id: "swapper" as const,
      name: "Tile Swapper",
      desc: "Swap positions of any two tiles on the grid.",
      price: 200,
      icon: "🧲",
      owned: powerups.swapper,
    },
    {
      id: "thaw" as const,
      name: "Glacier Thaw",
      desc: "Thaw and unlock all frozen ice tiles instantly.",
      price: 100,
      icon: "🔥",
      owned: powerups.thaw,
    },
  ];

  const panelBg = isDark ? "#16152a" : "#ffffff";
  const borderCol = isDark ? "rgba(100,90,180,0.3)" : "rgba(200,195,230,0.8)";
  const cardBg = isDark ? "#1d1b38" : "#fbfbfe";
  const textCol = isDark ? "#c4bcff" : "#4a3fa0";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl p-6 relative flex flex-col gap-4 max-h-[90vh] overflow-y-auto"
        style={{
          background: panelBg,
          border: `1.5px solid ${borderCol}`,
          boxShadow: isDark ? "0 20px 50px rgba(0,0,0,0.6)" : "0 20px 50px rgba(100,100,150,0.15)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center shrink-0">
          <div>
            <h3 className="text-xl font-black uppercase tracking-wider" style={{ color: textCol }}>
              Shop & Cosmetics
            </h3>
            <span className="text-xs font-semibold opacity-70" style={{ color: isDark ? "#8b82cc" : "#6c63ff" }}>
              Tools, tile skins, and merge FX
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all hover:scale-110 active:scale-90"
            style={{
              background: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
              color: isDark ? "#fff" : "#333",
            }}
          >
            ✕
          </button>
        </div>

        {/* Coins Balance */}
        <div
          className="p-3 rounded-2xl flex items-center justify-between shadow-inner shrink-0"
          style={{
            background: isDark ? "rgba(0,0,0,0.25)" : "rgba(108,99,255,0.05)",
            border: `1px dashed ${isDark ? "rgba(108,99,255,0.25)" : "rgba(108,99,255,0.18)"}`,
          }}
        >
          <span className="text-xs font-black uppercase tracking-wider" style={{ color: isDark ? "#6b6490" : "#8e86b2" }}>
            Current Balance
          </span>
          <span className="text-lg font-black text-amber-500 flex items-center gap-1.5">
            🪙 {coins.toLocaleString()}
          </span>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl shrink-0" style={{ background: isDark ? "rgba(0,0,0,0.3)" : "rgba(108,99,255,0.07)" }}>
          {(
            [
              { id: "powerups", label: "🛠️ Tools" },
              { id: "skins", label: "🎨 Skins" },
              { id: "particles", label: "✨ FX" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className="py-1.5 rounded-lg text-xs font-black transition-all"
              style={{
                background: tab === t.id ? "linear-gradient(135deg, #6C63FF, #EC4899)" : "transparent",
                color: tab === t.id ? "#fff" : textCol,
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="flex flex-col gap-3 overflow-y-auto pr-1">
          {tab === "powerups" &&
            items.map((item) => {
              const canAfford = coins >= item.price;
              return (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl flex items-center justify-between border"
                  style={{
                    background: cardBg,
                    borderColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)",
                  }}
                >
                  <div className="flex items-center gap-3 flex-1 pr-3">
                    <span className="text-3xl shrink-0">{item.icon}</span>
                    <div className="min-w-0">
                      <h4 className="text-sm font-black" style={{ color: isDark ? "#e8e4ff" : "#2d2b55" }}>
                        {item.name}
                      </h4>
                      <p className="text-[11px] leading-tight opacity-75 mt-0.5" style={{ color: isDark ? "#8b82cc" : "#6b6490" }}>
                        {item.desc}
                      </p>
                      <span
                        className="inline-block text-[10px] font-black uppercase mt-1 px-2 py-0.5 rounded-full"
                        style={{
                          background: isDark ? "rgba(108,99,255,0.12)" : "rgba(108,99,255,0.06)",
                          color: "#6c63ff",
                        }}
                      >
                        Owned: {item.owned}
                      </span>
                    </div>
                  </div>
                  <button
                    disabled={!canAfford}
                    onClick={() => buyPowerup(item.id, item.price)}
                    className="px-4 py-2 rounded-xl text-xs font-black text-white shrink-0 transition-all hover:scale-105 active:scale-95 disabled:opacity-30 disabled:pointer-events-none"
                    style={{
                      background: "linear-gradient(135deg, #ffd700, #f59e0b)",
                    }}
                  >
                    🪙 {item.price}
                  </button>
                </div>
              );
            })}

          {tab === "skins" &&
            TILE_SKINS.map((sk) => {
              const owned = unlockedSkins.includes(sk.id);
              const equipped = activeSkin === sk.id;
              const canAfford = coins >= sk.price;
              return (
                <div
                  key={sk.id}
                  className="p-3.5 rounded-2xl flex items-center justify-between border"
                  style={{
                    background: cardBg,
                    borderColor: equipped
                      ? "#6C63FF"
                      : isDark
                        ? "rgba(255,255,255,0.05)"
                        : "rgba(0,0,0,0.04)",
                  }}
                >
                  <div className="flex items-center gap-3 flex-1 pr-3">
                    <span className="text-3xl shrink-0">{sk.preview}</span>
                    <div>
                      <h4 className="text-sm font-black" style={{ color: isDark ? "#e8e4ff" : "#2d2b55" }}>
                        {sk.name}
                      </h4>
                      <p className="text-[11px] opacity-75 mt-0.5" style={{ color: isDark ? "#8b82cc" : "#6b6490" }}>
                        {sk.desc}
                      </p>
                    </div>
                  </div>
                  <button
                    disabled={!owned && !canAfford}
                    onClick={() => onBuyOrEquipSkin(sk.id)}
                    className="px-3.5 py-2 rounded-xl text-xs font-black shrink-0 transition-all hover:scale-105 active:scale-95 disabled:opacity-30"
                    style={{
                      background: equipped
                        ? "linear-gradient(135deg, #10b981, #059669)"
                        : owned
                          ? "linear-gradient(135deg, #6C63FF, #4f46e5)"
                          : "linear-gradient(135deg, #ffd700, #f59e0b)",
                      color: "#fff",
                    }}
                  >
                    {equipped ? "Equipped ✓" : owned ? "Equip" : `🪙 ${sk.price}`}
                  </button>
                </div>
              );
            })}

          {tab === "particles" &&
            PARTICLE_THEMES.map((pt) => {
              const owned = unlockedParticles.includes(pt.id);
              const equipped = activeParticle === pt.id;
              const canAfford = coins >= pt.price;
              return (
                <div
                  key={pt.id}
                  className="p-3.5 rounded-2xl flex items-center justify-between border"
                  style={{
                    background: cardBg,
                    borderColor: equipped
                      ? "#EC4899"
                      : isDark
                        ? "rgba(255,255,255,0.05)"
                        : "rgba(0,0,0,0.04)",
                  }}
                >
                  <div className="flex items-center gap-3 flex-1 pr-3">
                    <span className="text-3xl shrink-0">{pt.preview}</span>
                    <div>
                      <h4 className="text-sm font-black" style={{ color: isDark ? "#e8e4ff" : "#2d2b55" }}>
                        {pt.name}
                      </h4>
                      <p className="text-[11px] opacity-75 mt-0.5" style={{ color: isDark ? "#8b82cc" : "#6b6490" }}>
                        {pt.desc}
                      </p>
                    </div>
                  </div>
                  <button
                    disabled={!owned && !canAfford}
                    onClick={() => onBuyOrEquipParticle(pt.id)}
                    className="px-3.5 py-2 rounded-xl text-xs font-black shrink-0 transition-all hover:scale-105 active:scale-95 disabled:opacity-30"
                    style={{
                      background: equipped
                        ? "linear-gradient(135deg, #10b981, #059669)"
                        : owned
                          ? "linear-gradient(135deg, #EC4899, #9333ea)"
                          : "linear-gradient(135deg, #ffd700, #f59e0b)",
                      color: "#fff",
                    }}
                  >
                    {equipped ? "Active ✓" : owned ? "Equip" : `🪙 ${pt.price}`}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
