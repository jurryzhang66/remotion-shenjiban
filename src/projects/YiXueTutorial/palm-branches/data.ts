/**
 * @module projects/YiXueTutorial/palm-branches/data
 * @description 十二地支掌视频:字幕表(对齐配音实测时间)。
 * @deps lib/time, ./config
 */
import { sec } from "../../../lib/time.ts";
import { TIMING } from "./config.ts";

/** 旁白字幕(7 段,时间戳待配音实测回填) */
export const SUBTITLES: { start: number; end: number; text: string }[] = [
  {
    start: sec(0.2),
    end: TIMING.V1_E,
    text: "一分钟学会掐指一算。不用死记,伸出你的左掌。",
  },
  {
    start: TIMING.V2_S,
    end: TIMING.V2_E,
    text: "从食指根起:子、丑、寅、卯、辰、巳;跳到小指根回走:午、未、申、酉、戌、亥。",
  },
  {
    start: TIMING.V3_S,
    end: TIMING.V3_E,
    text: "六冲:子午冲、丑未冲、寅申冲、卯酉冲、辰戌冲、巳亥冲。隔掌相对,气场相反。",
  },
  {
    start: TIMING.V4_S,
    end: TIMING.V4_E,
    text: "六合:子丑合、寅亥合、卯戌合、辰酉合、巳申合、午未合。六对相合,阴阳相济。",
  },
  {
    start: TIMING.V5_S,
    end: TIMING.V5_E,
    text: "三刑:寅巳申无恩之刑、丑戌未恃势之刑、子卯无礼之刑、辰午酉亥自刑。",
  },
  {
    start: TIMING.V6_S,
    end: TIMING.V6_E,
    text: "六害:子未害、丑午害、寅巳害、卯辰害、申亥害、酉戌害。穿者,暗中相阻。",
  },
  {
    start: TIMING.V7_S,
    end: TIMING.V7_E,
    text: "冲、合、刑、害——四组关系尽在一掌。掌图在心,地支不乱。",
  },
];
