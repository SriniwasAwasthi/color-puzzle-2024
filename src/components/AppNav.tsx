import { useRef, useEffect, useState } from "react";
import {
  Gamepad2,
  Map as MapIcon,
  Wrench,
  ShoppingBag,
  Zap,
  CalendarCheck,
  Swords,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Trophy,
  BarChart3,
  Music,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { TRACKS, TrackId } from "../hooks/useMusic";
import { SOUND_PACKS, SoundPackId } from "../hooks/useSounds";
import { HowToPlay } from "./HowToPlay";

export type SectionId =
  | "game"
  | "maps"
  | "studio"
  | "shop"
  | "skills"
  | "daily"
  | "gauntlet";

interface NavItem {
  id: SectionId;
  label: string;
  shortLabel: string;
  icon: typeof Gamepad2;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "game", label: "Game", shortLabel: "Game", icon: Gamepad2 },
  { id: "maps", label: "Maps", shortLabel: "Maps", icon: MapIcon },
  { id: "studio", label: "Studio", shortLabel: "Studio", icon: Wrench },
  { id: "shop", label: "Shop", shortLabel: "Shop", icon: ShoppingBag },
  { id: "skills", label: "Skills", shortLabel: "Skills", icon: Zap },
  { id: "daily", label: "Daily", shortLabel: "Daily", icon: CalendarCheck },
  { id: "gauntlet", label: "Gauntlet", shortLabel: "Gauntlet", icon: Swords },
];

interface AppNavProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  coins: number;
  shopBadgeCount: number;
  dailyBadgeCount: number;
  muted: boolean;
  onToggleMute: () => void;
  trackId: TrackId;
  onSelectTrack: (id: TrackId) => void;
  soundPack: SoundPackId;
  onSelectSoundPack: (id: SoundPackId) => void;
  musicVolume: number;
  onMusicVolume: (v: number) => void;
  sfxVolume: number;
  onSfxVolume: (v: number) => void;
  onOpenLeaderboard: () => void;
  onOpenStats: () => void;
}

export function AppNav({
  activeSection,
  onSelectSection,
  coins,
  shopBadgeCount,
  dailyBadgeCount,
  muted,
  onToggleMute,
  trackId,
  onSelectTrack,
  soundPack,
  onSelectSoundPack,
  musicVolume,
  onMusicVolume,
  sfxVolume,
  onSfxVolume,
  onOpenLeaderboard,
  onOpenStats,
}: AppNavProps) {
  const { isDark, toggle: toggleTheme } = useTheme();
  const [showAudioMenu, setShowAudioMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showAudioMenu) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowAudioMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler, { passive: true });
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [showAudioMenu]);

  const barBg = isDark ? "rgba(17, 16, 34, 0.86)" : "rgba(255, 255, 255, 0.86)";
  const borderCol = isDark ? "rgba(108, 99, 255, 0.28)" : "rgba(200, 195, 230, 0.75)";
  const textAccent = isDark ? "#c4bcff" : "#4a3fa0";
  const textMuted = isDark ? "#7c74a8" : "#8b83b0";
  const menuBg = isDark ? "#1a1930" : "#ffffff";

  return (
    <>
      {/* Top Platform Header */}
      <header
        className="sticky top-0 z-[70] w-full backdrop-blur-xl border-b transition-colors"
        style={{
          background: barBg,
          borderColor: borderCol,
          paddingTop: "env(safe-area-inset-top)",
        }}
      >
        <div className="max-w-6xl mx-auto px-2.5 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Brand */}
          <button
            onClick={() => onSelectSection("game")}
            className="flex items-center gap-2.5 shrink-0 text-left group"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs text-white shadow-lg transition-transform group-hover:scale-105"
              style={{
                background: "linear-gradient(135deg, #6C63FF 0%, #EC4899 55%, #f59e0b 100%)",
                boxShadow: "0 0 18px rgba(108,99,255,0.45)",
              }}
            >
              2024
            </div>
            <div className="hidden sm:block leading-tight">
              <div
                className="text-sm font-black tracking-tight"
                style={{ color: isDark ? "#f4f2ff" : "#1e1b4b" }}
              >
                COLOR PUZZLE
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-indigo-400">
                Cyber Arcade
              </div>
            </div>
          </button>

          {/* Desktop 7-Section Navigation */}
          <nav className="hidden lg:flex items-center gap-1 p-1 rounded-2xl border" style={{
            background: isDark ? "rgba(10, 9, 22, 0.65)" : "rgba(241, 240, 248, 0.85)",
            borderColor: borderCol,
          }}>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const badge =
                item.id === "shop"
                  ? shopBadgeCount
                  : item.id === "daily"
                    ? dailyBadgeCount
                    : 0;

              return (
                <button
                  key={item.id}
                  onClick={() => onSelectSection(item.id)}
                  className="relative px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all duration-200 hover:scale-[1.03]"
                  style={{
                    background: isActive
                      ? "linear-gradient(135deg, #6C63FF, #EC4899)"
                      : "transparent",
                    color: isActive ? "#ffffff" : textAccent,
                    boxShadow: isActive ? "0 4px 16px rgba(108,99,255,0.42)" : "none",
                  }}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {badge > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-amber-500 text-black text-[9px] font-black leading-tight">
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Utility Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Coins Pill */}
            <button
              onClick={() => onSelectSection("shop")}
              title="Open Shop & Vault"
              className="h-8 px-2 sm:px-2.5 rounded-xl flex items-center gap-1 text-[11px] sm:text-xs font-black transition-all active:scale-95 border"
              style={{
                background: isDark ? "rgba(245,158,11,0.14)" : "rgba(245,158,11,0.1)",
                borderColor: "rgba(245,158,11,0.35)",
                color: "#f59e0b",
              }}
            >
              <span>🪙</span>
              <span className="tabular-nums">{coins.toLocaleString()}</span>
            </button>

            {/* Quick Leaderboard */}
            <button
              onClick={onOpenLeaderboard}
              title="Leaderboard"
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all active:scale-95 border"
              style={{
                background: isDark ? "rgba(245,158,11,0.12)" : "rgba(245,158,11,0.08)",
                borderColor: "rgba(245,158,11,0.28)",
                color: "#f59e0b",
              }}
            >
              <Trophy className="w-3.5 h-3.5" />
            </button>

            {/* Quick Career Stats */}
            <button
              onClick={onOpenStats}
              title="Career Analytics"
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all active:scale-95 border"
              style={{
                background: isDark ? "rgba(108,99,255,0.15)" : "rgba(108,99,255,0.08)",
                borderColor: borderCol,
                color: textAccent,
              }}
            >
              <BarChart3 className="w-3.5 h-3.5" />
            </button>

            {/* Mute */}
            <button
              onClick={onToggleMute}
              title={muted ? "Unmute music" : "Mute music"}
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all hover:scale-105 border"
              style={{
                background: isDark ? "rgba(108,99,255,0.15)" : "rgba(108,99,255,0.08)",
                borderColor: borderCol,
                color: muted ? textMuted : textAccent,
              }}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            {/* Audio Studio Popover */}
            <div ref={menuRef} className="relative">
              <button
                onClick={() => setShowAudioMenu((v) => !v)}
                title="Music tracks, sound packs & volume"
                className="w-8 h-8 rounded-xl flex items-center justify-center transition-all hover:scale-105 border"
                style={{
                  background: showAudioMenu
                    ? "rgba(108,99,255,0.28)"
                    : isDark
                      ? "rgba(108,99,255,0.15)"
                      : "rgba(108,99,255,0.08)",
                  borderColor: borderCol,
                  color: textAccent,
                }}
              >
                <Music className="w-3.5 h-3.5" />
              </button>

              {showAudioMenu && (
                <div
                  className="absolute right-0 top-10 z-[100] rounded-2xl overflow-hidden p-3 flex flex-col gap-2.5 w-[min(17rem,calc(100vw-20px))]"
                  style={{
                    background: menuBg,
                    border: `1px solid ${borderCol}`,
                    boxShadow: "0 12px 36px rgba(0,0,0,0.45)",
                  }}
                >
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest mb-1" style={{ color: textMuted }}>
                      Soft Jazz Lounge
                    </div>
                    {TRACKS.map((track) => {
                      const isCurrent = track.id === trackId;
                      return (
                        <button
                          key={track.id}
                          onClick={() => onSelectTrack(track.id as TrackId)}
                          className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-left"
                          style={{
                            background: isCurrent ? "rgba(108,99,255,0.18)" : "transparent",
                          }}
                        >
                          <span>{track.emoji}</span>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold" style={{ color: textAccent }}>
                              {track.name}
                            </div>
                            <div className="text-[10px]" style={{ color: textMuted }}>
                              {track.desc} · {track.bpm} BPM
                            </div>
                          </div>
                          {isCurrent && <span className="text-indigo-400 text-xs">♪</span>}
                        </button>
                      );
                    })}
                  </div>

                  <div className="border-t pt-2" style={{ borderColor: borderCol }}>
                    <div className="text-[10px] font-black uppercase tracking-widest mb-1.5" style={{ color: textMuted }}>
                      SFX Synth Pack
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {SOUND_PACKS.map((sp) => (
                        <button
                          key={sp.id}
                          onClick={() => onSelectSoundPack(sp.id as SoundPackId)}
                          className="px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 text-left"
                          style={{
                            background: soundPack === sp.id ? "rgba(236,72,153,0.22)" : "rgba(128,128,128,0.1)",
                            color: soundPack === sp.id ? "#ec4899" : textAccent,
                          }}
                        >
                          <span>{sp.emoji}</span>
                          <span className="truncate">{sp.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t pt-2 space-y-1.5" style={{ borderColor: borderCol }}>
                    <div className="flex items-center justify-between text-[10px] font-bold" style={{ color: textMuted }}>
                      <span>Music Vol</span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={musicVolume}
                        onChange={(e) => onMusicVolume(Number(e.target.value))}
                        className="w-28 accent-indigo-500"
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-bold" style={{ color: textMuted }}>
                      <span>SFX Vol</span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={sfxVolume}
                        onChange={(e) => onSfxVolume(Number(e.target.value))}
                        className="w-28 accent-pink-500"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-all hover:scale-105 border"
              style={{
                background: isDark ? "rgba(255,220,80,0.14)" : "rgba(30,28,60,0.08)",
                borderColor: borderCol,
                color: isDark ? "#ffd700" : "#4a3fa0",
              }}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <HowToPlay />
          </div>
        </div>

        {/* Tablet secondary nav row (md to lg) */}
        <div className="hidden md:flex lg:hidden max-w-6xl mx-auto px-4 pb-2.5 gap-1.5 justify-center flex-wrap">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const badge =
              item.id === "shop"
                ? shopBadgeCount
                : item.id === "daily"
                  ? dailyBadgeCount
                  : 0;
            return (
              <button
                key={item.id}
                onClick={() => onSelectSection(item.id)}
                className="px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all"
                style={{
                  background: isActive
                    ? "linear-gradient(135deg, #6C63FF, #EC4899)"
                    : isDark
                      ? "rgba(255,255,255,0.04)"
                      : "rgba(0,0,0,0.04)",
                  color: isActive ? "#fff" : textAccent,
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {badge > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-amber-500 text-black text-[9px] font-black">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Mobile Bottom Navigation Dock (Safe-Area Aware for Android Gesture Nav) */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-[70] border-t backdrop-blur-xl px-1 pt-1.5 grid grid-cols-7 gap-0.5"
        style={{
          background: barBg,
          borderColor: borderCol,
          paddingBottom: "max(0.45rem, env(safe-area-inset-bottom))",
        }}
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          const badge =
            item.id === "shop"
              ? shopBadgeCount
              : item.id === "daily"
                ? dailyBadgeCount
                : 0;

          return (
            <button
              key={item.id}
              onClick={() => onSelectSection(item.id)}
              className="relative flex flex-col items-center justify-center min-h-[48px] py-1 rounded-xl transition-all active:scale-95"
              style={{
                background: isActive
                  ? "linear-gradient(135deg, rgba(108,99,255,0.34), rgba(236,72,153,0.28))"
                  : "transparent",
                color: isActive ? (isDark ? "#ffffff" : "#4a3fa0") : textMuted,
              }}
            >
              {isActive && (
                <span
                  className="absolute top-0.5 w-5 h-0.5 rounded-full"
                  style={{ background: "linear-gradient(90deg, #6C63FF, #EC4899)" }}
                />
              )}
              <Icon className="w-4 h-4" />
              <span className="text-[9.5px] font-extrabold mt-0.5 truncate max-w-full px-0.5">
                {item.shortLabel}
              </span>
              {badge > 0 && (
                <span className="absolute top-1 right-1.5 w-2 h-2 rounded-full bg-amber-500 ring-2 ring-[#111022]" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
