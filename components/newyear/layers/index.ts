import type { ComponentType } from "react";
import FireworksLayer from "./FireworksLayer";
import ConfettiLayer from "./ConfettiLayer";
import YearTextLayer from "./YearTextLayer";
import GreetingLayer from "./GreetingLayer";
import type { NEWYEAR } from "../config";

/**
 * Layer registry. To ADD a layer: create a component in this folder, add a flag
 * in `../config.ts` (`layers`), and add one line here.
 * To REMOVE one: set its flag to false, or delete its line.
 */
export const layers: { id: keyof typeof NEWYEAR.layers; Component: ComponentType }[] = [
  { id: "fireworks", Component: FireworksLayer },
  { id: "confetti", Component: ConfettiLayer },
  { id: "yearText", Component: YearTextLayer },
  { id: "greeting", Component: GreetingLayer },
];
