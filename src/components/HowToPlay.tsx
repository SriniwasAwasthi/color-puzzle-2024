import { useState } from "react";
import { HelpCircle } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export function HowToPlay() {
  const [open, setOpen] = useState(false);
  const { isDark } = useTheme();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        title="How to play"
        className="w-8 h-8 sm:w-auto sm:h-8 sm:px-2.5 rounded-xl flex items-center justify-center gap-1 text-xs font-bold border transition-all active:scale-95"
        style={{
          background: isDark ? "rgba(108,99,255,0.15)" : "rgba(108,99,255,0.08)",
          borderColor: isDark ? "rgba(108,99,255,0.28)" : "rgba(200,195,230,0.75)",
          color: isDark ? "#c4bcff" : "#4a3fa0",
        }}
      >
        <HelpCircle className="w-3.5 h-3.5 sm:hidden" />
        <span className="hidden sm:inline">How to play?</span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-[90]" onClick={() => setOpen(false)} />
          <div
            className="absolute top-10 right-0 rounded-2xl p-4 text-sm w-[min(17rem,calc(100vw-24px))] z-[100]"
            style={{
              background: isDark ? "#1a1930" : "#ffffff",
              border: `1px solid ${isDark ? "rgba(108,99,255,0.35)" : "rgba(200,195,230,0.8)"}`,
              boxShadow: "0 12px 36px rgba(0,0,0,0.38)",
            }}
          >
            <div className="font-black text-base mb-2" style={{ color: isDark ? "#f4f2ff" : "#2d2b55" }}>
              How to Play
            </div>
            <ul className="space-y-1.5 text-xs leading-relaxed" style={{ color: isDark ? "#a59dd6" : "#7b72b8" }}>
              <li>
                On phone, <strong style={{ color: isDark ? "#fff" : "#4a3fa0" }}>swipe</strong> anywhere on the board in any direction.
              </li>
              <li>
                On desktop, use <strong style={{ color: isDark ? "#fff" : "#4a3fa0" }}>arrow keys</strong> or{" "}
                <strong style={{ color: isDark ? "#fff" : "#4a3fa0" }}>WASD</strong>.
              </li>
              <li>
                Tiles with the same number{" "}
                <strong style={{ color: isDark ? "#fff" : "#4a3fa0" }}>merge</strong> when they collide.
              </li>
              <li>
                Reach the{" "}
                <strong
                  style={{
                    background: "linear-gradient(135deg,#ffd700,#ff6b6b,#9b59b6)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  2024
                </strong>{" "}
                tile to win!
              </li>
              <li>Game ends when no moves are left.</li>
              <li>
                Tap <strong style={{ color: "#6C63FF" }}>🎵</strong> to pick Soft Jazz tracks & volume.
              </li>
            </ul>
            <button
              onClick={() => setOpen(false)}
              className="mt-3 w-full py-1.5 rounded-xl text-xs font-bold transition-colors"
              style={{
                background: isDark ? "rgba(108,99,255,0.18)" : "rgba(108,99,255,0.08)",
                color: isDark ? "#c4bcff" : "#4a3fa0",
              }}
            >
              Got it
            </button>
          </div>
        </>
      )}
    </div>
  );
}
