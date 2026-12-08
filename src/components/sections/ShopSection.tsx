import { useEffect, useState } from "react";
import { useTheme } from "../../context/ThemeContext";
import {
  TILE_SKINS,
  PARTICLE_THEMES,
  TileSkinId,
  ParticleThemeId,
} from "../../game/cosmetics";
import { CompanionDef, CompanionId } from "../../game/companions";
import { MysteryBoxItem, MysteryBoxReward } from "../../game/mysteryBox";

interface ShopSectionProps {
  coins: number;
  powerups: { hammer: number; swapper: number; thaw: number };
  buyPowerup: (type: "hammer" | "swapper" | "thaw", price: number) => boolean;
  activeSkin: TileSkinId;
  unlockedSkins: TileSkinId[];
  onBuyOrEquipSkin: (id: TileSkinId) => boolean;
  activeParticle: ParticleThemeId;
  unlockedParticles: ParticleThemeId[];
  onBuyOrEquipParticle: (id: ParticleThemeId) => boolean;
  companions: CompanionDef[];
  unlockedCompanions: CompanionId[];
  activeCompanionId: CompanionId;
  onBuyOrEquipCompanion: (id: CompanionId) => boolean;
  isDailyBoxReady: boolean;
  queuedBoxes: MysteryBoxItem[];
  totalBoxesOpened: number;
  lastBoxReward: { box: MysteryBoxItem; reward: MysteryBoxReward } | null;
  onOpenDailyBox: () => void;
  onOpenQueuedBox: (id: string) => void;
  onOpenAllBoxes: () => void;
  onClearLastReward: () => void;
  initialTab?: "powerups" | "skins" | "particles" | "companions" | "vault";
}

export function ShopSection({
  coins,
  powerups,
  buyPowerup,
  activeSkin,
  unlockedSkins,
  onBuyOrEquipSkin,
  activeParticle,
  unlockedParticles,
  onBuyOrEquipParticle,
  companions,
  unlockedCompanions,
  activeCompanionId,
  onBuyOrEquipCompanion,
  isDailyBoxReady,
  queuedBoxes,
  totalBoxesOpened,
  lastBoxReward,
  onOpenDailyBox,
  onOpenQueuedBox,
  onOpenAllBoxes,
  onClearLastReward,
  initialTab = "powerups",
}: ShopSectionProps) {
  const { isDark } = useTheme();
  const [tab, setTab] = useState<"powerups" | "skins" | "particles" | "companions" | "vault">(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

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

  const cardBg = isDark ? "rgba(26, 25, 48, 0.9)" : "rgba(255, 255, 255, 0.92)";
  const borderCol = isDark ? "rgba(108, 99, 255, 0.28)" : "rgba(200, 195, 230, 0.75)";
  const textAccent = isDark ? "#c4bcff" : "#4a3fa0";
  const textMuted = isDark ? "#7d74a8" : "#8b83b0";

  const vaultBadge = queuedBoxes.length + (isDailyBoxReady ? 1 : 0);

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-3.5 sm:py-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-16 flex flex-col gap-3.5 sm:gap-6 animate-fade-in">
      {/* Store Banner */}
      <div
        className="rounded-3xl p-4 sm:p-6 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
        style={{ background: cardBg, borderColor: borderCol }}
      >
        <div className="flex items-start justify-between gap-2 sm:block">
          <div className="min-w-0">
            <div className="text-[10px] sm:text-[11px] font-black uppercase tracking-widest text-amber-400">
              Cyber Arcade Armory
            </div>
            <h2
              className="text-xl sm:text-3xl font-black tracking-tight mt-0.5"
              style={{
                background: "linear-gradient(135deg, #ffd700 0%, #EC4899 55%, #6C63FF 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Shop & Mystery Vault
            </h2>
            <p className="text-[11px] sm:text-xs mt-0.5 sm:mt-1" style={{ color: textMuted }}>
              Tools, tile skins, merge FX, companions & Mystery Boxes.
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
              Balance
            </div>
            <div className="text-xl font-black text-amber-500 tabular-nums">
              {coins.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-1.5 flex-wrap">
        {(
          [
            { id: "powerups", short: "🛠️ Tools", label: "🛠️ Power-Ups" },
            { id: "skins", short: "🎨 Skins", label: "🎨 Tile Skins" },
            { id: "particles", short: "✨ FX", label: "✨ Particle FX" },
            { id: "companions", short: "🦊 Pets", label: "🦊 Companions" },
            { id: "vault", short: `🎁 Vault${vaultBadge > 0 ? ` (${vaultBadge})` : ""}`, label: `🎁 Mystery Vault${vaultBadge > 0 ? ` (${vaultBadge})` : ""}` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-black transition-all border shrink-0 active:scale-95"
            style={{
              background:
                tab === t.id ? "linear-gradient(135deg, #6C63FF, #EC4899)" : cardBg,
              borderColor: tab === t.id ? "transparent" : borderCol,
              color: tab === t.id ? "#fff" : textAccent,
            }}
          >
            <span className="sm:hidden">{t.short}</span>
            <span className="hidden sm:inline">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "powerups" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {items.map((item) => {
            const canAfford = coins >= item.price;
            return (
              <div
                key={item.id}
                className="p-4 sm:p-5 rounded-3xl border flex flex-col justify-between gap-3 sm:gap-4"
                style={{ background: cardBg, borderColor: borderCol }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-3xl sm:text-4xl">{item.icon}</span>
                      <h4 className="text-sm sm:text-base font-black sm:hidden" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                        {item.name}
                      </h4>
                    </div>
                    <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-400">
                      Owned: {item.owned}
                    </span>
                  </div>
                  <h4 className="hidden sm:block text-base font-black mt-3" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                    {item.name}
                  </h4>
                  <p className="text-xs mt-1.5 sm:mt-1 leading-relaxed" style={{ color: textMuted }}>
                    {item.desc}
                  </p>
                </div>
                <button
                  disabled={!canAfford}
                  onClick={() => buyPowerup(item.id, item.price)}
                  className="w-full py-2.5 rounded-xl text-xs font-black text-white transition-all hover:scale-[1.02] disabled:opacity-35"
                  style={{ background: "linear-gradient(135deg, #ffd700, #f59e0b)" }}
                >
                  Buy · 🪙 {item.price}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === "skins" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TILE_SKINS.map((sk) => {
            const owned = unlockedSkins.includes(sk.id);
            const equipped = activeSkin === sk.id;
            const canAfford = coins >= sk.price;
            return (
              <div
                key={sk.id}
                className="p-5 rounded-3xl border flex flex-col justify-between gap-4"
                style={{
                  background: cardBg,
                  borderColor: equipped ? "#6C63FF" : borderCol,
                }}
              >
                <div>
                  <span className="text-4xl">{sk.preview}</span>
                  <h4 className="text-base font-black mt-3" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                    {sk.name}
                  </h4>
                  <p className="text-xs mt-1" style={{ color: textMuted }}>
                    {sk.desc}
                  </p>
                </div>
                <button
                  disabled={!owned && !canAfford}
                  onClick={() => onBuyOrEquipSkin(sk.id)}
                  className="w-full py-2.5 rounded-xl text-xs font-black text-white transition-all hover:scale-[1.02] disabled:opacity-35"
                  style={{
                    background: equipped
                      ? "linear-gradient(135deg, #10b981, #059669)"
                      : owned
                        ? "linear-gradient(135deg, #6C63FF, #4f46e5)"
                        : "linear-gradient(135deg, #ffd700, #f59e0b)",
                  }}
                >
                  {equipped ? "Equipped ✓" : owned ? "Equip Skin" : `Unlock · 🪙 ${sk.price}`}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === "particles" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PARTICLE_THEMES.map((pt) => {
            const owned = unlockedParticles.includes(pt.id);
            const equipped = activeParticle === pt.id;
            const canAfford = coins >= pt.price;
            return (
              <div
                key={pt.id}
                className="p-5 rounded-3xl border flex flex-col justify-between gap-4"
                style={{
                  background: cardBg,
                  borderColor: equipped ? "#EC4899" : borderCol,
                }}
              >
                <div>
                  <span className="text-4xl">{pt.preview}</span>
                  <h4 className="text-base font-black mt-3" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                    {pt.name}
                  </h4>
                  <p className="text-xs mt-1" style={{ color: textMuted }}>
                    {pt.desc}
                  </p>
                </div>
                <button
                  disabled={!owned && !canAfford}
                  onClick={() => onBuyOrEquipParticle(pt.id)}
                  className="w-full py-2.5 rounded-xl text-xs font-black text-white transition-all hover:scale-[1.02] disabled:opacity-35"
                  style={{
                    background: equipped
                      ? "linear-gradient(135deg, #10b981, #059669)"
                      : owned
                        ? "linear-gradient(135deg, #EC4899, #9333ea)"
                        : "linear-gradient(135deg, #ffd700, #f59e0b)",
                  }}
                >
                  {equipped ? "Active ✓" : owned ? "Equip FX" : `Unlock · 🪙 ${pt.price}`}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === "companions" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {companions.map((c) => {
            const owned = unlockedCompanions.includes(c.id);
            const equipped = activeCompanionId === c.id;
            const canAfford = coins >= c.price;
            return (
              <div
                key={c.id}
                className="p-5 rounded-3xl border flex flex-col justify-between gap-4"
                style={{
                  background: cardBg,
                  borderColor: equipped ? c.accent : borderCol,
                }}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0"
                    style={{ background: `${c.accent}22`, border: `1.5px solid ${c.accent}55` }}
                  >
                    {c.emoji}
                  </div>
                  <div>
                    <div className="text-base font-black" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                      {c.name}
                    </div>
                    <div className="text-[11px] font-bold" style={{ color: c.accent }}>
                      {c.title} · ⚡ {c.ultimateName}
                    </div>
                    <p className="text-xs mt-1" style={{ color: textMuted }}>
                      {c.ultimateDesc}
                    </p>
                  </div>
                </div>
                <button
                  disabled={!owned && !canAfford}
                  onClick={() => onBuyOrEquipCompanion(c.id)}
                  className="w-full py-2.5 rounded-xl text-xs font-black text-white transition-all hover:scale-[1.02] disabled:opacity-35"
                  style={{
                    background: equipped
                      ? "linear-gradient(135deg, #10b981, #059669)"
                      : owned
                        ? "linear-gradient(135deg, #6C63FF, #4f46e5)"
                        : "linear-gradient(135deg, #ffd700, #f59e0b)",
                  }}
                >
                  {equipped ? "Active Companion ✓" : owned ? "Set Active" : `Adopt · 🪙 ${c.price}`}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === "vault" && (
        <div className="flex flex-col gap-4">
          {lastBoxReward && (
            <div
              className="p-5 rounded-3xl border-2 text-center flex flex-col items-center gap-2"
              style={{
                background: "rgba(245,158,11,0.14)",
                borderColor: "#f59e0b",
              }}
            >
              <div className="text-4xl animate-bounce">{lastBoxReward.box.icon}</div>
              <div className="text-xs font-black uppercase tracking-widest text-amber-500">
                {lastBoxReward.reward.rarity} Loot Unlocked!
              </div>
              <div className="text-base font-black" style={{ color: isDark ? "#fff" : "#1e1b4b" }}>
                {lastBoxReward.reward.summary}
              </div>
              <button
                onClick={onClearLastReward}
                className="px-4 py-1.5 rounded-xl text-xs font-bold bg-black/20"
                style={{ color: textAccent }}
              >
                Collect
              </button>
            </div>
          )}

          <div
            className="p-5 rounded-3xl border flex items-center justify-between gap-4"
            style={{
              background: isDailyBoxReady
                ? "linear-gradient(135deg, rgba(245,158,11,0.18), rgba(236,72,153,0.12))"
                : cardBg,
              borderColor: isDailyBoxReady ? "#f59e0b" : borderCol,
            }}
          >
            <div className="flex items-center gap-3.5">
              <span className={`text-4xl ${isDailyBoxReady ? "animate-bounce" : "opacity-50"}`}>🎁</span>
              <div>
                <div className="text-base font-black" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                  Daily Free Mystery Box
                </div>
                <div className="text-xs" style={{ color: textMuted }}>
                  {isDailyBoxReady
                    ? "Ready to open! Total Vault boxes opened: " + totalBoxesOpened
                    : "Claimed today · Come back tomorrow!"}
                </div>
              </div>
            </div>
            <button
              disabled={!isDailyBoxReady}
              onClick={onOpenDailyBox}
              className="px-5 py-2.5 rounded-xl text-xs font-black text-white shrink-0 disabled:opacity-35"
              style={{ background: "linear-gradient(135deg, #f59e0b, #ec4899)" }}
            >
              {isDailyBoxReady ? "Open Box!" : "Claimed ✓"}
            </button>
          </div>

          {queuedBoxes.length > 0 && (
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-xs font-black uppercase tracking-wider" style={{ color: textAccent }}>
                Earned Mystery Boxes ({queuedBoxes.length})
              </span>
              <button
                onClick={onOpenAllBoxes}
                className="px-4 py-2 rounded-xl text-xs font-black text-white transition-all hover:scale-105 active:scale-95 shadow-lg"
                style={{ background: "linear-gradient(135deg, #f59e0b, #ec4899)" }}
              >
                🎁 Collect All ({queuedBoxes.length})
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {queuedBoxes.length === 0 ? (
              <div className="col-span-full py-10 text-center text-xs opacity-65 rounded-3xl border" style={{ background: cardBg, borderColor: borderCol, color: textMuted }}>
                Win matches, defeat Campaign Bosses, or unlock every 5th Achievement to earn Mystery Boxes!
              </div>
            ) : (
              queuedBoxes.map((box) => (
                <div
                  key={box.id}
                  className="p-4 rounded-2xl border flex items-center justify-between gap-3"
                  style={{ background: cardBg, borderColor: borderCol }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-3xl">{box.icon}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-black truncate" style={{ color: isDark ? "#f1efff" : "#1e1b4b" }}>
                        {box.title}
                      </div>
                      <div className="text-[11px] truncate" style={{ color: textMuted }}>
                        {box.subtitle}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onOpenQueuedBox(box.id)}
                    className="px-3.5 py-2 rounded-xl text-xs font-black text-white shrink-0"
                    style={{ background: "linear-gradient(135deg, #6C63FF, #EC4899)" }}
                  >
                    Open 🎁
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
