"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import "./christmas.css";
import { CHRISTMAS } from "./config";
import { isWithinWindow } from "./utils";
import { layers } from "./layers";

const noopSubscribe = () => () => {};

/**
 * Seasonal decoration root. Mounted once in app/layout.tsx.
 * Renders nothing on the server and until the browser confirms the feature is
 * switched on, so it can never affect SSR, SEO or hydration.
 */
export default function ChristmasDecor() {
  const pathname = usePathname() || "";
  // false on the server and during hydration, then the real answer in the browser.
  const active = useSyncExternalStore(
    noopSubscribe,
    () => CHRISTMAS.enabled && isWithinWindow(CHRISTMAS.activeFrom, CHRISTMAS.activeUntil),
    () => false,
  );

  if (!active) return null;
  if (CHRISTMAS.hideOnPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  return (
    <div data-christmas>
      {layers.map(({ id, Component }) => (CHRISTMAS.layers[id] ? <Component key={id} /> : null))}
    </div>
  );
}
