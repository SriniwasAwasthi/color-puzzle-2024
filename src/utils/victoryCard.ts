import { Grid } from "../game/logic";
import { TileSkinId } from "../game/cosmetics";

const TILE_COLORS: Record<number, { bg: string; fg: string }> = {
  2: { bg: "#6366f1", fg: "#ffffff" },
  4: { bg: "#06b6d4", fg: "#0c4a6e" },
  8: { bg: "#10b981", fg: "#022c22" },
  16: { bg: "#84cc16", fg: "#1a2e05" },
  32: { bg: "#f59e0b", fg: "#451a03" },
  64: { bg: "#f97316", fg: "#ffffff" },
  128: { bg: "#ef4444", fg: "#ffffff" },
  256: { bg: "#ec4899", fg: "#ffffff" },
  512: { bg: "#9333ea", fg: "#ffffff" },
  1024: { bg: "#4f46e5", fg: "#ffffff" },
  2024: { bg: "#ffd700", fg: "#1a1200" },
  4096: { bg: "#00ffff", fg: "#0f172a" },
};

export function downloadVictoryCardPng(opts: {
  grid: Grid;
  score: number;
  moves: number;
  highestTile: number;
  won: boolean;
  modeLabel: string;
  skin: TileSkinId;
}) {
  const W = 720;
  const H = 880;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#120f2b");
  bg.addColorStop(0.5, "#1f1645");
  bg.addColorStop(1, "#0b0a18");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative glow circles
  ctx.fillStyle = "rgba(108, 99, 255, 0.16)";
  ctx.beginPath();
  ctx.arc(120, 120, 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(236, 72, 153, 0.14)";
  ctx.beginPath();
  ctx.arc(600, 720, 200, 0, Math.PI * 2);
  ctx.fill();

  // Header
  ctx.fillStyle = "#ffd700";
  ctx.font = "900 44px Inter, Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(opts.won ? "2024 VICTORY!" : "2024 RUN CARD", W / 2, 78);

  ctx.fillStyle = "#c4bcff";
  ctx.font = "700 20px Inter, Segoe UI, sans-serif";
  ctx.fillText(`${opts.modeLabel} · Skin: ${opts.skin.toUpperCase()}`, W / 2, 115);

  // Stats Row
  const stats = [
    { label: "SCORE", val: opts.score.toLocaleString() },
    { label: "MOVES", val: String(opts.moves) },
    { label: "TOP TILE", val: String(opts.highestTile) },
  ];
  stats.forEach((st, idx) => {
    const bx = 60 + idx * 206;
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    roundRect(ctx, bx, 145, 188, 86, 16);
    ctx.fill();
    ctx.strokeStyle = "rgba(196,188,255,0.22)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#94a3b8";
    ctx.font = "800 13px Inter, Segoe UI, sans-serif";
    ctx.fillText(st.label, bx + 94, 176);

    ctx.fillStyle = "#ffffff";
    ctx.font = "900 28px Inter, Segoe UI, sans-serif";
    ctx.fillText(st.val, bx + 94, 212);
  });

  // Board Snapshot
  const n = opts.grid.length;
  const boardBox = 490;
  const boardX = (W - boardBox) / 2;
  const boardY = 265;
  ctx.fillStyle = "rgba(255,255,255,0.05)";
  roundRect(ctx, boardX - 16, boardY - 16, boardBox + 32, boardBox + 32, 24);
  ctx.fill();

  const gap = 10;
  const cellSize = (boardBox - gap * (n - 1)) / n;

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const cx = boardX + c * (cellSize + gap);
      const cy = boardY + r * (cellSize + gap);
      const cell = opts.grid[r][c];
      if (!cell) {
        ctx.fillStyle = "rgba(255,255,255,0.07)";
        roundRect(ctx, cx, cy, cellSize, cellSize, 12);
        ctx.fill();
      } else if (cell.isObstacle) {
        ctx.fillStyle = "#404040";
        roundRect(ctx, cx, cy, cellSize, cellSize, 12);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = `900 ${Math.round(cellSize * 0.4)}px sans-serif`;
        ctx.fillText("🪨", cx + cellSize / 2, cy + cellSize * 0.63);
      } else {
        const pal = TILE_COLORS[cell.value] ?? { bg: "#ec4899", fg: "#ffffff" };
        ctx.fillStyle = pal.bg;
        roundRect(ctx, cx, cy, cellSize, cellSize, 12);
        ctx.fill();
        ctx.fillStyle = pal.fg;
        const fontSize = cell.value >= 1000 ? cellSize * 0.28 : cellSize * 0.38;
        ctx.font = `900 ${Math.round(fontSize)}px Inter, Segoe UI, sans-serif`;
        ctx.fillText(String(cell.value), cx + cellSize / 2, cy + cellSize * 0.62);
      }
    }
  }

  // Footer
  ctx.fillStyle = "#6b6490";
  ctx.font = "600 16px Inter, Segoe UI, sans-serif";
  ctx.fillText(
    `Color Puzzle 2024 · ${new Date().toLocaleDateString()}`,
    W / 2,
    835
  );

  const dataUrl = canvas.toDataURL("image/png");
  const filename = `color-puzzle-2024-${opts.score}.png`;
  const bridge = (window as unknown as { AndroidBridge?: { savePng?: (url: string, name: string) => void } }).AndroidBridge;
  if (bridge?.savePng) {
    bridge.savePng(dataUrl, filename);
    return;
  }

  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
