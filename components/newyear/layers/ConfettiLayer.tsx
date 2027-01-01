"use client";

import { useEffect, useRef } from "react";
import { NEWYEAR } from "../config";
import { pick, prefersReducedMotion, rand } from "../utils";

type Piece = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vr: number;
  tilt: number;
  vt: number;
  phase: number;
  color: string;
  life: number;
};

/**
 * Two "party poppers" in the bottom corners shoot confetti up and inwards; the
 * pieces then flutter down. Fires on load and again every `gapSeconds`.
 * The loop only runs while there are pieces on screen.
 */
export default function ConfettiLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const cfg = NEWYEAR.confetti;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let pieces: Piece[] = [];
    let raf = 0;
    let last = 0;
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

    const fire = (fromLeft: boolean) => {
      const small = w < 640;
      const count = Math.round(cfg.piecesPerCannon * (small ? 0.6 : 1));
      const power = Math.min(1.3, Math.max(0.75, h / 750));
      for (let i = 0; i < count; i++) {
        // angle measured up from the floor, aimed inwards (55 to 85 degrees)
        const a = (rand(55, 85) * Math.PI) / 180;
        const speed = rand(900, 1500) * power;
        const dir = fromLeft ? 1 : -1;
        pieces.push({
          x: fromLeft ? 8 : w - 8,
          y: h - 8,
          vx: Math.cos(a) * speed * dir,
          vy: -Math.sin(a) * speed,
          w: rand(6, 10),
          h: rand(9, 15),
          rot: rand(0, Math.PI * 2),
          vr: rand(-6, 6),
          tilt: rand(0, Math.PI * 2),
          vt: rand(4, 9),
          phase: rand(0, Math.PI * 2),
          color: pick(NEWYEAR.colors),
          life: 0,
        });
      }
    };

    const frame = (now: number) => {
      const dt = Math.min((now - (last || now)) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);

      const live: Piece[] = [];
      for (const p of pieces) {
        p.life += dt;
        p.vy += 380 * dt; // gravity
        p.vx *= 1 - 2.0 * dt; // air drag
        p.vy *= 1 - 2.0 * dt;
        p.phase += dt * 3;
        p.x += (p.vx + Math.sin(p.phase) * 38) * dt; // flutter sideways
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        p.tilt += p.vt * dt;
        if (p.y > h + 20 || p.life > 9) continue;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.tilt)); // tumbling look
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life > 7 ? Math.max(0, (9 - p.life) / 2) : 0.95;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
        live.push(p);
      }
      pieces = live;

      if (pieces.length) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false;
        ctx.clearRect(0, 0, w, h);
      }
    };

    const burst = () => {
      if (document.hidden) return;
      fire(true);
      fire(false);
      if (!running) {
        running = true;
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const schedule = (seconds: number) => {
      timer = setTimeout(() => {
        burst();
        schedule(cfg.gapSeconds);
      }, seconds * 1000);
    };

    resize();
    window.addEventListener("resize", resize);
    schedule(cfg.firstDelaySeconds);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="ny-canvas" aria-hidden="true" />;
}
