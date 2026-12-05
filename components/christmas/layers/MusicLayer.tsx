"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CHRISTMAS } from "../config";
import { assetPath } from "../utils";

const PREF_KEY = "xmas-music"; // "off" once the visitor has muted it

/**
 * Calm background Jingle Bells.
 *  - Hidden entirely if the mp3 isn't in place yet.
 *  - Browsers block sound until the visitor interacts, so it starts on the
 *    first click / tap / key press (unless they previously muted it).
 *  - A small bell button toggles it; the choice is remembered.
 */
export default function MusicLayer() {
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const wantedRef = useRef(true); // visitor hasn't muted it

  // 1) Does the mp3 exist?
  useEffect(() => {
    let cancelled = false;
    fetch(assetPath(CHRISTMAS.assets.music), { method: "HEAD" })
      .then((res) => {
        const type = res.headers.get("content-type") || "";
        if (!cancelled && res.ok && !type.includes("text/html")) setAvailable(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const start = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return false;
    if (!audio.paused) return true; // already playing, don't restart the fade-in
    try {
      audio.volume = 0;
      await audio.play();
      // gentle fade-in
      clearInterval(fadeRef.current);
      const target = CHRISTMAS.music.volume;
      fadeRef.current = setInterval(() => {
        audio.volume = Math.min(target, audio.volume + target / 20);
        if (audio.volume >= target) clearInterval(fadeRef.current);
      }, 100);
      setPlaying(true);
      return true;
    } catch {
      return false; // autoplay blocked; wait for a gesture
    }
  }, []);

  const stop = useCallback(() => {
    clearInterval(fadeRef.current);
    audioRef.current?.pause();
    setPlaying(false);
  }, []);

  // 2) Set up the audio element and the "first interaction" starter.
  useEffect(() => {
    if (!available) return;
    const audio = new Audio(assetPath(CHRISTMAS.assets.music));
    audio.loop = true;
    audio.preload = "auto";
    audioRef.current = audio;

    wantedRef.current = localStorage.getItem(PREF_KEY) !== "off";

    // Only these count as a "user gesture" for browser autoplay rules (scrolling
    // and touchstart do not, so touchend / pointerup / click are needed for phones).
    const events = ["pointerdown", "pointerup", "click", "touchend", "keydown"] as const;
    const detach = () => events.forEach((ev) => window.removeEventListener(ev, onGesture));
    async function onGesture(e: Event) {
      if ((e.target as Element | null)?.closest?.("[data-xmas-music]")) return; // the button handles itself
      if (!wantedRef.current) return detach();
      if (await start()) detach();
    }

    if (wantedRef.current) {
      start().then((ok) => {
        if (!ok) events.forEach((ev) => window.addEventListener(ev, onGesture, { passive: true }));
      });
    }

    // Be polite: pause while the tab is hidden, resume when back.
    let resume = false;
    const onVisibility = () => {
      if (document.hidden) {
        resume = !audio.paused;
        audio.pause();
      } else if (resume && wantedRef.current) {
        audio.play().catch(() => {});
        resume = false;
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      detach();
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(fadeRef.current);
      audio.pause();
      audioRef.current = null;
    };
  }, [available, start]);

  if (!available) return null;

  const toggle = async () => {
    if (playing) {
      wantedRef.current = false;
      localStorage.setItem(PREF_KEY, "off");
      stop();
    } else {
      wantedRef.current = true;
      localStorage.removeItem(PREF_KEY);
      await start();
    }
  };

  return (
    <button
      type="button"
      data-xmas-music
      className="xmas-music-btn"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={playing ? "Mute Christmas music" : "Play Christmas music"}
      title={playing ? "Mute Christmas music" : "Play Christmas music"}
    >
      {/* speaker icon: sound waves when playing, a cross when silent */}
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" />
        {playing ? (
          <>
            <path d="M15.5 8.5a5 5 0 0 1 0 7" />
            <path d="M18.5 5.5a9 9 0 0 1 0 13" />
          </>
        ) : (
          <>
            <path d="M16 9l5 6" />
            <path d="M21 9l-5 6" />
          </>
        )}
      </svg>
    </button>
  );
}
