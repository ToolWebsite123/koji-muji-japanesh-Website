// Small items for the 8 love-type ことり (original shapes, 40×40 box).
// Plain path data, so the page (SVG) and the share image (canvas Path2D) draw the same thing.

import type { LoveType } from "./love-type";

export const ITEM_PATHS: Record<LoveType["item"], { d: string; fill: string }[]> = {
  sun: [
    { d: "M20 4 L22 10 L18 10 Z M20 36 L22 30 L18 30 Z M4 20 L10 18 L10 22 Z M36 20 L30 18 L30 22 Z M8.7 8.7 L13.6 12.2 L12.2 13.6 Z M31.3 31.3 L26.4 27.8 L27.8 26.4 Z M31.3 8.7 L27.8 13.6 L26.4 12.2 Z M8.7 31.3 L12.2 26.4 L13.6 27.8 Z", fill: "#F2B544" },
    { d: "M20 12 A8 8 0 1 1 19.99 12 Z", fill: "#F7C85C" },
  ],
  star: [
    { d: "M20 4 L24.5 15 L36 15.5 L27 23 L30 34.5 L20 28 L10 34.5 L13 23 L4 15.5 L15.5 15 Z", fill: "#F3D58E" },
    { d: "M4 36 L13 28 L14.5 29.5 L6 37.5 Z", fill: "#C8B8F0" },
  ],
  firework: [
    { d: "M19 4 H21 V14 H19 Z M19 26 H21 V36 H19 Z M4 19 H14 V21 H4 Z M26 19 H36 V21 H26 Z M8 9.4 L9.4 8 L16 14.6 L14.6 16 Z M24 25.4 L25.4 24 L32 30.6 L30.6 32 Z M30.6 8 L32 9.4 L25.4 16 L24 14.6 Z M14.6 24 L16 25.4 L9.4 32 L8 30.6 Z", fill: "#F27A9A" },
    { d: "M20 16 A4 4 0 1 1 19.99 16 Z", fill: "#F3D58E" },
  ],
  pinwheel: [
    { d: "M20 20 L20 5 C28 5 31 12 20 20 Z M20 20 L35 20 C35 28 28 31 20 20 Z M20 20 L20 35 C12 35 9 28 20 20 Z M20 20 L5 20 C5 12 12 9 20 20 Z", fill: "#5CC2B4" },
    { d: "M19 20 H21 V39 H19 Z", fill: "#C99545" },
  ],
  letter: [
    { d: "M4 10 H36 V32 H4 Z", fill: "#FFF6EE" },
    { d: "M4 10 L20 23 L36 10 L36 12.5 L20 25.5 L4 12.5 Z", fill: "#E7B9C6" },
    { d: "M20 19 A4.5 4.5 0 1 1 19.99 19 Z", fill: "#C92D55" },
  ],
  moon: [{ d: "M26 5 A15 15 0 1 0 35 27 A12 12 0 1 1 26 5 Z", fill: "#F3D58E" }],
  leaf: [
    { d: "M6 34 C6 16 18 6 35 5 C34 22 24 34 6 34 Z", fill: "#7DBA6E" },
    { d: "M7 33 L30 10 L31 11 L8 34 Z", fill: "#4E8A43" },
  ],
  flower: [
    { d: "M20 6 A6 6 0 1 1 19.99 6 Z M31 14 A6 6 0 1 1 30.99 14 Z M27 28 A6 6 0 1 1 26.99 28 Z M13 28 A6 6 0 1 1 12.99 28 Z M9 14 A6 6 0 1 1 8.99 14 Z", fill: "#F2A3BA" },
    { d: "M20 16 A4.5 4.5 0 1 1 19.99 16 Z", fill: "#F3D58E" },
  ],
};
