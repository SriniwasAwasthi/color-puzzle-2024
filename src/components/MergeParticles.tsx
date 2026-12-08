import { useEffect, useRef } from "react";
import { ParticleThemeId } from "../game/cosmetics";
import { MergeBurstEvent } from "../hooks/useGame";

interface MergeParticlesProps {
  burst: MergeBurstEvent | null;
  gridSize: number;
  theme: ParticleThemeId;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  maxR: number;
  life: number;
  maxLife: number;
  color: string;
  kind: "spark" | "ring" | "confetti";
}

const COLORS = ["#6C63FF", "#EC4899", "#f59e0b", "#22d3ee", "#34d399", "#ffd700"];

export function MergeParticles({ burst, gridSize, theme }: MergeParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!burst || theme === "standard") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width || 400;
    canvas.height = rect.height || 400;

    for (const coord of burst.coords) {
      // Only spawn heavy confetti on 64+ or always for shockwave/sparks
      if (theme === "confetti" && coord.value < 32) continue;
      if (theme === "sparks" && coord.value < 8) continue;

      const cx = ((coord.c + 0.5) / gridSize) * canvas.width;
      const cy = ((coord.r + 0.5) / gridSize) * canvas.height;
      const color = COLORS[Math.floor(Math.log2(Math.max(2, coord.value))) % COLORS.length];

      if (theme === "shockwave") {
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: 0,
          vy: 0,
          r: 8,
          maxR: (canvas.width / gridSize) * 1.15,
          life: 0,
          maxLife: 28,
          color,
          kind: "ring",
        });
      } else {
        const count = theme === "confetti" ? 18 : 12;
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
          const speed = 1.6 + Math.random() * 3.8;
          particlesRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: theme === "confetti" ? 4.5 : 2.8,
            maxR: 0,
            life: 0,
            maxLife: 26 + Math.floor(Math.random() * 14),
            color: theme === "confetti" ? COLORS[i % COLORS.length] : color,
            kind: theme === "confetti" ? "confetti" : "spark",
          });
        }
      }
    }

    const tick = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const alive: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life++;
        if (p.life >= p.maxLife) continue;
        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;

        if (p.kind === "ring") {
          p.r += (p.maxR - p.r) * 0.18;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3 * alpha;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.94;
          p.vy = p.vy * 0.94 + (p.kind === "confetti" ? 0.14 : 0);
          ctx.fillStyle = p.color;
          if (p.kind === "confetti") {
            ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r * 1.4);
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * alpha, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
        alive.push(p);
      }

      particlesRef.current = alive;
      if (alive.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, [burst, gridSize, theme]);

  useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  if (theme === "standard") return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-30 rounded-2xl"
    />
  );
}
