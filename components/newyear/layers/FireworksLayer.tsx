"use client";

import { useEffect, useRef } from "react";
import { NEWYEAR } from "../config";
import { pick, prefersReducedMotion, rand } from "../utils";

type Rocket = { x: number; y: number; targetY: number; color: string; trail: [number, number][] };
type Spark = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number };

/**
 * Occasional fireworks: a rocket climbs, then bursts into a sphere or ring of
 * sparks that drift down and fade. The animation loop only runs while something
 * is on screen, so it costs nothing between bursts.
 */
export default function FireworksLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const cfg = NEWYEAR.fireworks;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let rockets: Rocket[] = [];
    let sparks: Spark[] = [];
    let raf = 0;
    let last = 0;
    let running = false;
    let launchTimer: ReturnType<typeof setTimeout> | undefined;
    let burstTimer: ReturnType<typeof setTimeout> | undefined;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const explode = (r: Rocket) => {
      const small = w < 640;
      const count = Math.round(cfg.sparksPerBurst * (small ? 0.6 : 1));
      const scale = Math.min(1.2, Math.max(0.6, Math.min(w, h) / 700));
      const ring = Math.random() < 0.4; // ring = constant speed, sphere = varied speed
      const second = Math.random() < 0.5 ? pick(NEWYEAR.colors) : r.color;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
        const speed = (ring ? 190 : rand(70, 230)) * scale;
        sparks.push({
          x: r.x,
          y: r.y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          life: 0,
          max: rand(1.3, 2.1),
          color: i % 3 === 0 ? second : r.color,
          size: rand(1.4, 2.6),
        });
      }
    };

    const frame = (now: number) => {
      const dt = Math.min((now - (last || now)) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);

      // rockets
      const alive: Rocket[] = [];
      for (const r of rockets) {
        r.trail.push([r.x, r.y]);
        if (r.trail.length > 7) r.trail.shift();
        r.y -= 520 * dt;
        if (r.y <= r.targetY) {
          explode(r);
          continue;
        }
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(r.trail[0][0], r.trail[0][1]);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        alive.push(r);
      }
      rockets = alive;

      // sparks
      const live: Spark[] = [];
      for (const s of sparks) {
        s.life += dt;
        if (s.life >= s.max) continue;
        const drag = 1 - 1.7 * dt;
        s.vx *= drag;
        s.vy = s.vy * drag + 75 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const t = s.life / s.max;
        const alpha = 1 - t * t;
        const size = s.size * (1 - 0.45 * t);
        ctx.fillStyle = s.color;
        ctx.globalAlpha = alpha * 0.28; // soft halo
        ctx.beginPath();
        ctx.arc(s.x, s.y, size * 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha; // bright core
        ctx.beginPath();
        ctx.arc(s.x, s.y, size, 0, Math.PI * 2);
        ctx.fill();
        live.push(s);
      }
      ctx.globalAlpha = 1;
      sparks = live;

      if (rockets.length || sparks.length) {
        raf = requestAnimationFrame(frame);
      } else {
        running = false; // idle until the next launch
        ctx.clearRect(0, 0, w, h);
      }
    };

    const ensureLoop = () => {
      if (running) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };

    const launch = () => {
      rockets.push({
        x: rand(w * 0.12, w * 0.88),
        y: h + 10,
        targetY: rand(h * 0.12, h * 0.45),
        color: pick(NEWYEAR.colors),
        trail: [],
      });
      ensureLoop();
    };

    const schedule = (seconds: number) => {
      launchTimer = setTimeout(() => {
        if (!document.hidden) {
          launch();
          if (Math.random() < 0.3) burstTimer = setTimeout(launch, 350); // occasional double
        }
        schedule(rand(cfg.minGapSeconds, cfg.maxGapSeconds));
      }, seconds * 1000);
    };

    resize();
    window.addEventListener("resize", resize);
    schedule(cfg.firstDelaySeconds);
    return () => {
      clearTimeout(launchTimer);
      clearTimeout(burstTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="ny-canvas" aria-hidden="true" />;
}
