// Isolated helpers (deliberately not importing anything from the rest of the site).

const basePath = (() => {
  const url = process.env.NEXT_PUBLIC_SITE_URL;
  if (!url) return "";
  try {
    return new URL(url).pathname.replace(/\/+$/, "");
  } catch {
    return "";
  }
})();

/** Public URL for a file under /public, honouring a sub-folder deployment. */
export function assetPath(path: string): string {
  return `${basePath}/${path.replace(/^\/+/, "")}`;
}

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
