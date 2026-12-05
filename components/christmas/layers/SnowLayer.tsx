"use client";

import { useEffect, useRef } from "react";
import { CHRISTMAS } from "../config";
import { prefersReducedMotion } from "../utils";

type Flake = { x: number; y: number; size: number; speed: number; drift: number; phase: number; sprite: number };

const SPRITE_SIZES = [3, 4.5, 6.5];

/** Pre-render a soft white flake with a faint blue rim so it shows on white pages too. */
function makeSprite(radius: number, dpr: number): HTMLCanvasElement {
  const pad = 3;
  const px = Math.ceil((radius + pad) * 2 * dpr);
  const c = document.createElement("canvas");
  c.width = c.height = px;
  const g = c.getContext("2d");
  if (g) {
    const mid = px / 2;
    const grad = g.createRadialGradient(mid, mid, 0, mid, mid, radius * dpr);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.7, "rgba(255,255,255,0.95)");
    grad.addColorStop(1, "rgba(255,255,255,0.8)");
    g.shadowColor = "rgba(60,100,170,0.55)";
    g.shadowBlur = 3 * dpr;
    g.fillStyle = grad;
    g.beginPath();
    g.arc(mid, mid, radius * dpr, 0, Math.PI * 2);
    g.fill();
  }
  return c;
}

export default function SnowLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const cfg = CHRISTMAS.snow;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const sprites = SPRITE_SIZES.map((r) => makeSprite(r, dpr));
    let w = 0;
    let h = 0;
    const flakes: Flake[] = [];
    let raf = 0;
    let last = 0;

    const spawn = (anywhere: boolean): Flake => {
      const sprite = Math.floor(Math.random() * sprites.length);
      // bigger flakes fall a touch faster (parallax feel)
      const t = (sprite + 1) / sprites.length;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10,
        size: SPRITE_SIZES[sprite],
        speed: cfg.minSpeed + (cfg.maxSpeed - cfg.minSpeed) * t * (0.6 + Math.random() * 0.4),
        drift: 8 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        sprite,
      };
    };

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const target = Math.min(cfg.maxFlakes, Math.max(cfg.minFlakes, Math.round(w / cfg.pxPerFlake)));
      if (flakes.length > target) flakes.length = target;
      while (flakes.length < target) flakes.push(spawn(true));
    };

    const frame = (now: number) => {
      const dt = Math.min((now - (last || now)) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += dt * 0.8;
        f.y += f.speed * dt;
        f.x += Math.sin(f.phase) * f.drift * dt;
        if (f.y > h + 10) flakes[i] = spawn(false);
        else if (f.x < -10) f.x = w + 10;
        else if (f.x > w + 10) f.x = -10;
        const s = sprites[f.sprite];
        ctx.drawImage(s, f.x * dpr - s.width / 2, f.y * dpr - s.height / 2);
      }
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="xmas-snow" aria-hidden="true" />;
}
