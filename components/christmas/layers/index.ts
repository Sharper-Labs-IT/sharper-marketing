import type { ComponentType } from "react";
import SnowLayer from "./SnowLayer";
import SantaLayer from "./SantaLayer";
import MusicLayer from "./MusicLayer";
import type { CHRISTMAS } from "../config";

/**
 * Layer registry. To ADD a layer: create a component in this folder, add a flag
 * in `../config.ts` (`layers`), and add one line here.
 * To REMOVE one: set its flag to false, or delete its line.
 */
export const layers: { id: keyof typeof CHRISTMAS.layers; Component: ComponentType }[] = [
  { id: "snow", Component: SnowLayer },
  { id: "santa", Component: SantaLayer },
  { id: "music", Component: MusicLayer },
];
