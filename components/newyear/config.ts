/**
 * New Year celebration: central switchboard.
 *
 * Everything lives in `components/newyear/`. Nothing else in the site depends on it,
 * and it does not share code with the Christmas module (either can be deleted alone).
 *
 * TURN OFF, easiest first:
 *   1. Set `enabled: false` below (one line), or
 *   2. let `activeUntil` pass (it switches itself off), or
 *   3. delete the two `NEWYEAR` lines in `app/layout.tsx`, then delete this folder.
 */
export const NEWYEAR = {
  /** Master switch. false = nothing renders at all. */
  enabled: true,

  /** The year being welcomed (used in the greeting). */
  year: 2027,

  /** Optional date window (YYYY-MM-DD, inclusive). Use null for no limit. */
  activeFrom: "2026-12-28" as string | null,
  activeUntil: "2027-01-05" as string | null,

  /** Routes (prefix match) where the decoration is never shown. */
  hideOnPaths: ["/admin"],

  /** Turn individual layers on/off. */
  layers: {
    fireworks: true,
    confetti: true,
    yearText: true,
    greeting: true,
  },

  /** Brand navy / orange plus celebratory gold. Readable on dark and white sections. */
  colors: ["#ea580c", "#f59e0b", "#fbbf24", "#3b82f6", "#ec4899", "#8b5cf6", "#10b981"],

  fireworks: {
    firstDelaySeconds: 1.5,
    /** Random pause between launches. */
    minGapSeconds: 2.5,
    maxGapSeconds: 5,
    /** Sparks per burst (reduced automatically on small screens). */
    sparksPerBurst: 60,
  },

  confetti: {
    firstDelaySeconds: 1,
    /** Both corner "party poppers" fire every this many seconds. */
    gapSeconds: 18,
    piecesPerCannon: 45,
  },

  /** Sparks gather into the year number ("2027"), hold, then burst apart. */
  yearText: {
    firstDelaySeconds: 3,
    /** Play again every this many seconds. 0 = only once per page load. */
    repeatEverySeconds: 60,
    assembleSeconds: 2.4,
    holdSeconds: 3.2,
    disperseSeconds: 1.4,
  },

  greeting: {
    showAfterSeconds: 2,
    hideAfterSeconds: 10,
    title: "Happy New Year",
    message: "Wishing you a bright and successful year ahead, from all of us at Sharper Labs Marketing.",
  },
};
