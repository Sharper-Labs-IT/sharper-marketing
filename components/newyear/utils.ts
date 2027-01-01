// Isolated helpers (deliberately not importing anything from the rest of the site).

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** True when today (local time) is inside the optional from/until window. */
export function isWithinWindow(from: string | null, until: string | null): boolean {
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`;
  if (from && today < from) return false;
  if (until && today > until) return false;
  return true;
}

export const rand = (min: number, max: number) => min + Math.random() * (max - min);

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}
