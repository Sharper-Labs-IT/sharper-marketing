"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { NEWYEAR } from "../config";

const SEEN_KEY = "ny-greeting-seen"; // per browser tab session, so it never nags

function alreadySeen(): boolean {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * A small greeting card (bottom-right). Appears once per visit, closes itself
 * after a few seconds, and can be dismissed. It never covers the page content.
 */
export default function GreetingLayer() {
  const [phase, setPhase] = useState<"hidden" | "shown" | "leaving">("hidden");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const leave = useCallback(() => {
    try {
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* storage unavailable: just hide it */
    }
    setPhase("leaving");
    timers.current.push(setTimeout(() => setPhase("hidden"), 400));
  }, []);

  useEffect(() => {
    if (alreadySeen()) return;
    const { showAfterSeconds, hideAfterSeconds } = NEWYEAR.greeting;
    const pending = timers.current;
    pending.push(setTimeout(() => setPhase("shown"), showAfterSeconds * 1000));
    pending.push(setTimeout(leave, (showAfterSeconds + hideAfterSeconds) * 1000));
    return () => {
      pending.forEach(clearTimeout);
    };
  }, [leave]);

  if (phase === "hidden") return null;

  const { title, message } = NEWYEAR.greeting;
  return (
    <div
      className={`ny-greeting${phase === "leaving" ? " ny-greeting--leaving" : ""}`}
      role="status"
      aria-live="polite"
    >
      <span className="ny-greeting__badge" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
          <path d="M12 2l1.9 5.6L19.5 9l-5.6 1.9L12 16.5l-1.9-5.6L4.5 9l5.6-1.4L12 2z" />
          <path d="M19 14l.9 2.6L22.5 17.5l-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9L19 14z" opacity=".8" />
          <path d="M5 15l.7 2 2 .7-2 .7L5 20.5l-.7-2.1-2-.7 2-.7L5 15z" opacity=".7" />
        </svg>
      </span>
      <div className="ny-greeting__text">
        <strong>
          {title} <span className="ny-greeting__year">{NEWYEAR.year}</span>!
        </strong>
        <span>{message}</span>
      </div>
      <button type="button" className="ny-greeting__close" onClick={leave} aria-label="Dismiss greeting">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}
