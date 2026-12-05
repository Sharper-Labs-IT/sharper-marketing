"use client";

import { useEffect, useRef, useState, type AnimationEvent, type CSSProperties } from "react";
import { CHRISTMAS } from "../config";
import { assetPath, prefersReducedMotion } from "../utils";

/**
 * Santa's sleigh alternates between two flights:
 *   1) left -> right, high up the screen
 *   2) right -> left, along the bottom of the screen (mirrored so he faces left)
 * with a short pause (config.santa.gapSeconds) after each crossing.
 * The picture is cut into three layers (sleigh, reindeer, hat) that move
 * independently; see christmas.css for the keyframes.
 */
type Flight = { id: number; dir: "ltr" | "rtl"; top: number };

export default function SantaLayer() {
  const [flight, setFlight] = useState<Flight | null>(null);
  const counter = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const scheduleRef = useRef<(seconds: number) => void>(() => {});

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const schedule = (seconds: number) => {
      timer.current = setTimeout(() => {
        // Don't launch while the tab is in the background; just try again later.
        if (document.hidden) {
          schedule(5);
          return;
        }
        counter.current += 1;
        // odd flights go left -> right, even flights come back right -> left
        const dir = counter.current % 2 === 1 ? "ltr" : "rtl";
        setFlight({ id: counter.current, dir, top: 12 + Math.random() * 24 });
      }, seconds * 1000);
    };
    scheduleRef.current = schedule;
    schedule(CHRISTMAS.santa.firstDelaySeconds);
    return () => clearTimeout(timer.current);
  }, []);

  const onEnd = (e: AnimationEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return; // ignore the looping child animations
    setFlight(null);
    scheduleRef.current(CHRISTMAS.santa.gapSeconds);
  };

  if (!flight) return null;

  const rtl = flight.dir === "rtl";
  // left -> right keeps its height; right -> left runs along the bottom edge
  const position: CSSProperties = rtl ? { bottom: "12px" } : { top: `${flight.top}%` };
  const vars: Record<string, string> = {
    "--xmas-cross": `${CHRISTMAS.santa.crossSeconds}s`,
    "--xmas-santa-url": `url("${assetPath(CHRISTMAS.assets.santa)}")`,
  };
  const style: CSSProperties = { ...position, ...vars };

  return (
    <div className="xmas-santa-stage" aria-hidden="true">
      <div
        key={flight.id}
        className={`xmas-rig${rtl ? " xmas-rig-rtl" : ""}`}
        style={style}
        onAnimationEnd={onEnd}
      >
        {/* .xmas-flip mirrors everything (sleigh + trail) for the right -> left flight */}
        <div className="xmas-flip">
          <div className="xmas-float">
            <div className="xmas-layer xmas-sleigh" />
            <div className="xmas-layer xmas-deer" />
            <div className="xmas-layer xmas-hat" />
          </div>
          <div className="xmas-trail">
            <i /><i /><i /><i /><i /><i /><i /><i />
          </div>
        </div>
      </div>
    </div>
  );
}
