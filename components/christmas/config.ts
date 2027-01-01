/**
 * Christmas decoration: central switchboard.
 *
 * Everything seasonal lives in `components/christmas/` (plus the assets in
 * `public/images/christmas/`). Nothing else in the site depends on it.
 *
 * TURN OFF, easiest first:
 *   1. Set `enabled: false` below (one line), or
 *   2. let `activeUntil` pass (the decoration switches itself off), or
 *   3. delete the two marked lines in `app/layout.tsx`, then delete this folder
 *      and `public/images/christmas/`.
 */
export const CHRISTMAS = {
  /** Master switch. false = nothing renders at all. */
  enabled: false,

  /** Optional date window (YYYY-MM-DD, inclusive). Use null for no limit. */
  activeFrom: null as string | null,
  activeUntil: "2027-01-06" as string | null,

  /** Routes (prefix match) where the decoration is never shown. */
  hideOnPaths: ["/admin"],

  /** Turn individual layers on/off. */
  layers: {
    snow: true,
    santa: true,
    music: true,
  },

  /** Asset paths, relative to /public. */
  assets: {
    santa: "images/christmas/santa.png",
    // If this file is missing, the music layer (and its button) stays hidden.
    music: "audios/Jingle-Bells(chosic.com).mp3",
  },

  snow: {
    /** Flake density: one flake per this many px of screen width (bigger = fewer). */
    pxPerFlake: 14,
    minFlakes: 40,
    maxFlakes: 110,
    /** Fall speed in px/second (kept slow and calm). */
    minSpeed: 22,
    maxSpeed: 55,
  },

  santa: {
    /** Seconds Santa takes to cross the screen. */
    crossSeconds: 14,
    /** First flight after page load. */
    firstDelaySeconds: 5,
    /** Pause after each crossing before the next one (flights alternate L->R, R->L). */
    gapSeconds: 10,
  },

  music: {
    /** 0 to 1. Kept low so it plays calmly in the background. */
    volume: 0.25,
  },
};
