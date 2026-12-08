import { useEffect, useMemo, useState } from "react";
import { MoveSnapshot } from "../hooks/useGame";
import { useTheme } from "../context/ThemeContext";
import { Tile } from "./Tile";

interface ReplayAnalyzerModalProps {
  snapshots: MoveSnapshot[];
  onClose: () => void;
}

const DIR_ICON: Record<string, string> = {
  up: "⬆️",
  down: "⬇️",
  left: "⬅️",
  right: "➡️",
};

export function ReplayAnalyzerModal({ snapshots, onClose }: ReplayAnalyzerModalProps) {
  const { isDark } = useTheme();
  const [index, setIndex] = useState(Math.max(0, snapshots.length - 1));
  const [playing, setPlaying] = useState(false);

  const insights = useMemo(() => {
    if (snapshots.length <= 1) return { peakMove: null, turningPoint: null };
    let peak = snapshots[1];
    let worstSpaceDrop = snapshots[1];
    let maxDrop = -Infinity;

    for (let i = 1; i < snapshots.length; i++) {
      const s = snapshots[i];
      if (s.gained > peak.gained) peak = s;
      const prevEmpty = snapshots[i - 1].emptyCount;
      const drop = prevEmpty - s.emptyCount;
      if (!s.hadMerge && drop >= maxDrop) {
        maxDrop = drop;
        worstSpaceDrop = s;
      }
    }
    return { peakMove: peak, turningPoint: worstSpaceDrop };
  }, [snapshots]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setIndex((prev) => {
        if (prev >= snapshots.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 450);
    return () => clearInterval(timer);
  }, [playing, snapshots.length]);

  const snap = snapshots[index] ?? snapshots[0];
  if (!snap) return null;

  const size = snap.grid.length;
  const panelBg = isDark ? "#16152a" : "#ffffff";
  const borderCol = isDark ? "rgba(100,90,180,0.3)" : "rgba(200,195,230,0.8)";
  const textCol = isDark ? "#c4bcff" : "#4a3fa0";

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl p-5 flex flex-col gap-4 max-h-[92vh] overflow-y-auto"
        style={{
          background: panelBg,
          border: `1.5px solid ${borderCol}`,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black uppercase tracking-wider" style={{ color: textCol }}>
              📊 Move Analyzer & Replay
            </h3>
            <p className="text-[11px] opacity-75" style={{ color: isDark ? "#8b82cc" : "#6c63ff" }}>
              Inspect your last {snapshots.length - 1} recorded moves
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

        {/* Key Turning Points */}
        {insights.peakMove && (
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => {
                setPlaying(false);
                const idx = snapshots.findIndex((s) => s.moveNumber === insights.peakMove!.moveNumber);
                if (idx >= 0) setIndex(idx);
              }}
              className="p-2.5 rounded-xl text-left border transition-all hover:scale-[1.02]"
              style={{
                background: isDark ? "rgba(16,185,129,0.12)" : "rgba(16,185,129,0.08)",
                borderColor: "rgba(16,185,129,0.35)",
              }}
            >
              <div className="text-[10px] font-black uppercase text-emerald-500">⚡ Peak Move</div>
              <div className="text-xs font-bold mt-0.5" style={{ color: isDark ? "#e8e4ff" : "#2d2b55" }}>
                Move #{insights.peakMove.moveNumber} (+{insights.peakMove.gained})
              </div>
            </button>

            {insights.turningPoint && (
              <button
                onClick={() => {
                  setPlaying(false);
                  const idx = snapshots.findIndex((s) => s.moveNumber === insights.turningPoint!.moveNumber);
                  if (idx >= 0) setIndex(idx);
                }}
                className="p-2.5 rounded-xl text-left border transition-all hover:scale-[1.02]"
                style={{
                  background: isDark ? "rgba(239,68,68,0.12)" : "rgba(239,68,68,0.08)",
                  borderColor: "rgba(239,68,68,0.35)",
                }}
              >
                <div className="text-[10px] font-black uppercase text-red-500">⚠️ Turning Point</div>
                <div className="text-xs font-bold mt-0.5" style={{ color: isDark ? "#e8e4ff" : "#2d2b55" }}>
                  Move #{insights.turningPoint.moveNumber} ({insights.turningPoint.emptyCount} open)
                </div>
              </button>
            )}
          </div>
        )}

        {/* Mini Board Preview */}
        <div
          className="rounded-2xl p-2.5 mx-auto w-full max-w-[270px]"
          style={{
            background: isDark ? "#0f0e22" : "#eceaf6",
          }}
        >
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
            {snap.grid.flat().map((cell, i) => (
              <div
                key={i}
                className="aspect-square rounded-lg relative"
                style={{ background: isDark ? "rgba(50,44,110,0.35)" : "rgba(180,175,210,0.22)" }}
              >
                {cell && <Tile cell={cell} compact />}
              </div>
            ))}
          </div>
        </div>

        {/* Move Metadata */}
        <div className="flex items-center justify-between text-xs font-bold px-1" style={{ color: textCol }}>
          <span>
            Move #{snap.moveNumber}{" "}
            {snap.moveNumber > 0 ? `${DIR_ICON[snap.direction]} ${snap.direction.toUpperCase()}` : "(Start)"}
          </span>
          <span>
            Score: {snap.score.toLocaleString()} {snap.gained > 0 ? `(+${snap.gained})` : ""}
          </span>
        </div>

        {/* Scrubber & Playback */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (index >= snapshots.length - 1) setIndex(0);
              setPlaying((p) => !p);
            }}
            className="px-3 py-1.5 rounded-xl text-xs font-black text-white shrink-0"
            style={{ background: "linear-gradient(135deg, #6C63FF, #EC4899)" }}
          >
            {playing ? "⏸ Pause" : "▶ Play"}
          </button>
          <input
            type="range"
            min={0}
            max={Math.max(0, snapshots.length - 1)}
            value={index}
            onChange={(e) => {
              setPlaying(false);
              setIndex(Number(e.target.value));
            }}
            className="flex-1 accent-indigo-500"
          />
        </div>
      </div>
    </div>
  );
}
