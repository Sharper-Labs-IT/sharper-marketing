"use client";

import { useEffect, useRef } from "react";
import { NEWYEAR } from "../config";
import { prefersReducedMotion, rand } from "../utils";

/** Brand orange, amber and gold, plus brand navy so it stays visible on white sections. */
const PALETTE = ["#ea580c", "#f59e0b", "#fbbf24", "#1b2e5d"];
const PALETTE_WEIGHTS = [0.32, 0.28, 0.26, 0.14];

type Particle = {
  sx: number; // start (scattered)
  sy: number;
  tx: number; // target (a point inside the digits)
  ty: number;
  nx: number; // unit normal of the flight path, for a curved approach
  ny: number;
  curve: number;
  delay: number;
  phase: number;
  r: number;
  vx: number; // burst velocity when dispersing
  vy: number;
};

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function pickColorIndex(): number {
  let n = Math.random();
  for (let i = 0; i < PALETTE_WEIGHTS.length; i++) {
    n -= PALETTE_WEIGHTS[i];
    if (n <= 0) return i;
  }
  return 0;
}

/** Render the text off-screen and collect a grid of points that fall inside the glyphs. */
function sampleText(text: string, w: number, h: number) {
  const family = `${getComputedStyle(document.documentElement).getPropertyValue("--font-sora").trim() || "Sora"}, system-ui, sans-serif`;
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) return null;
  probe.font = `800 100px ${family}`;
  const textW = Math.min(w * 0.78, 760);
  const size = (100 * textW) / (probe.measureText(text).width || 1);

  const pad = 20;
  const cw = Math.ceil(textW + pad * 2);
  const ch = Math.ceil(size * 1.3);
  const off = document.createElement("canvas");
  off.width = cw;
  off.height = ch;
  const g = off.getContext("2d");
  if (!g) return null;
  g.font = `800 ${size}px ${family}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#000";
  g.fillText(text, cw / 2, ch / 2);

  const gap = Math.max(3, Math.round(textW / 140));
  const data = g.getImageData(0, 0, cw, ch).data;
  const originX = w / 2 - cw / 2;
  const originY = h * 0.42 - ch / 2;
  const pts: [number, number][] = [];
  for (let y = 0; y < ch; y += gap) {
    for (let x = 0; x < cw; x += gap) {
      if (data[(y * cw + x) * 4 + 3] > 128) {
        pts.push([originX + x + rand(-gap * 0.3, gap * 0.3), originY + y + rand(-gap * 0.3, gap * 0.3)]);
      }
    }
  }
  // keep the particle count sensible on very large screens
  while (pts.length > 1800) pts.splice(Math.floor(Math.random() * pts.length), 1);
  return { pts, gap, cx: w / 2, cy: h * 0.42 };
}

/**
 * Sparks fly in from all over the screen and gather into the year number,
 * hold and shimmer for a moment, then burst outwards and fade.
 * The loop only runs during the animation.
 */
export default function YearTextLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const cfg = NEWYEAR.yearText;
    const A = cfg.assembleSeconds;
    const H = cfg.holdSeconds;
    const D = cfg.disperseSeconds;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let groups: Particle[][] = PALETTE.map(() => []);
    let raf = 0;
    let startedAt = 0;
    let running = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      running = false;
      ctx.clearRect(0, 0, w, h);
    };

    const frame = (now: number) => {
      const t = (now - startedAt) / 1000;
      if (t >= A + H + D) {
        stop();
        return;
      }
      ctx.clearRect(0, 0, w, h);

      // overall opacity: fades in while gathering, fades out while bursting
      let alpha = 1;
      if (t < 0.6) alpha = t / 0.6;
      else if (t > A + H) alpha = Math.max(0, 1 - Math.pow((t - A - H) / D, 1.5));
      ctx.globalAlpha = alpha;

      groups.forEach((list, ci) => {
        ctx.fillStyle = PALETTE[ci];
        ctx.beginPath();
        for (const p of list) {
          let x: number;
          let y: number;
          let r = p.r;
          if (t < A) {
            const travel = A * 0.4;
            const prog = clamp((t - p.delay) / travel, 0, 1);
            const e = easeOut(prog);
            const off = p.curve * Math.sin(Math.PI * e);
            x = p.sx + (p.tx - p.sx) * e + p.nx * off;
            y = p.sy + (p.ty - p.sy) * e + p.ny * off;
          } else if (t < A + H) {
            x = p.tx + Math.sin(t * 2 + p.phase) * 0.9;
            y = p.ty + Math.cos(t * 1.7 + p.phase) * 0.9;
            r = p.r * (0.85 + 0.25 * Math.sin(t * 6 + p.phase)); // twinkle
          } else {
            const q = t - A - H;
            x = p.tx + p.vx * q;
            y = p.ty + p.vy * q + 70 * q * q;
          }
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      });
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    const play = () => {
      if (running || document.hidden) return;
      const spec = sampleText(String(NEWYEAR.year), w, h);
      if (!spec || !spec.pts.length) return;

      const base = clamp(spec.gap * 0.38, 1.3, 2.4);
      groups = PALETTE.map(() => []);
      for (const [tx, ty] of spec.pts) {
        const ang = Math.random() * Math.PI * 2;
        const rad = rand(0.3, 0.75) * Math.max(w, h);
        const sx = spec.cx + Math.cos(ang) * rad;
        const sy = spec.cy + Math.sin(ang) * rad * 0.7;
        const dx = tx - sx;
        const dy = ty - sy;
        const len = Math.hypot(dx, dy) || 1;
        const away = Math.atan2(ty - spec.cy, tx - spec.cx) + rand(-0.7, 0.7);
        const speed = rand(140, 420);
        groups[pickColorIndex()].push({
          sx,
          sy,
          tx,
          ty,
          nx: -dy / len,
          ny: dx / len,
          curve: rand(-90, 90),
          delay: rand(0, A * 0.6),
          phase: rand(0, Math.PI * 2),
          r: base * rand(0.8, 1.25),
          vx: Math.cos(away) * speed,
          vy: Math.sin(away) * speed - 60,
        });
      }
      running = true;
      startedAt = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const schedule = (seconds: number) => {
      timer = setTimeout(() => {
        play();
        if (cfg.repeatEverySeconds > 0) schedule(cfg.repeatEverySeconds);
      }, seconds * 1000);
    };

    const onResize = () => {
      stop(); // a layout change would leave the targets in the wrong place
      resize();
    };

    resize();
    window.addEventListener("resize", onResize);
    schedule(cfg.firstDelaySeconds);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="ny-canvas" aria-hidden="true" />;
}
