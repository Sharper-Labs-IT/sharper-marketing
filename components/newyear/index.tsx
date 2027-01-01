"use client";

import { useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import "./newyear.css";
import { NEWYEAR } from "./config";
import { isWithinWindow } from "./utils";
import { layers } from "./layers";

const noopSubscribe = () => () => {};

/**
 * New Year decoration root. Mounted once in app/layout.tsx.
 * Renders nothing on the server and until the browser confirms the feature is
 * switched on, so it can never affect SSR, SEO or hydration.
 */
export default function NewYearDecor() {
  const pathname = usePathname() || "";
  // false on the server and during hydration, then the real answer in the browser.
  const active = useSyncExternalStore(
    noopSubscribe,
    () => NEWYEAR.enabled && isWithinWindow(NEWYEAR.activeFrom, NEWYEAR.activeUntil),
    () => false,
  );

  if (!active) return null;
  if (NEWYEAR.hideOnPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return null;

  return (
    <div data-newyear>
      {layers.map(({ id, Component }) => (NEWYEAR.layers[id] ? <Component key={id} /> : null))}
    </div>
  );
}
