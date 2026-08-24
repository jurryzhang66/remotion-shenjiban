import {sec} from "../../lib/time";
import type {LayoutTable} from "../../theme/layouts";

export const FPS = 30;
export const TOTAL_FRAMES = sec(65);
export const LAYOUT: {portrait: LayoutTable; landscape: LayoutTable} = {
  landscape: {titleSize: 92, bodySize: 34, cardWidth: 350, top: 90, subtitleTop: 910},
  portrait: {titleSize: 82, bodySize: 42, cardWidth: 850, top: 190, subtitleTop: 1640},
} as const;
export const SCENES = {
  hook: [sec(0), sec(5)], fixed: [sec(5), sec(12)], rules: [sec(12), sec(25)],
  steps: [sec(25), sec(34)], ming: [sec(34), sec(45)], ke: [sec(45), sec(57)], summary: [sec(57), sec(65)],
} as const;
