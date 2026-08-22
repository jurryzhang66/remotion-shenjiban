/**
 * @module projects/YiXueTutorial/twelve-branches/data
 * @description 十二地支视频：五行分组 + 字幕表
 * @deps theme/colors, lib/time, ./config
 */
import { sec } from "../../../lib/time.ts";
import type { Wuxing } from "../../../theme/colors";
import { TIMING } from "./config.ts";

/** 五行分组（段3 高亮用），顺序与配音讲解一致：木→火→金→水→土。土 4 节点，其余各 2。 */
export const WUXING_GROUPS: { name: Wuxing; indices: number[] }[] = [
  { name: "木", indices: [2, 3] }, // 寅卯
  { name: "火", indices: [5, 6] }, // 巳午
  { name: "金", indices: [8, 9] }, // 申酉
  { name: "水", indices: [11, 0] }, // 亥子
  { name: "土", indices: [4, 10, 1, 7] }, // 辰戌丑未
];

/** 旁白字幕（5 句，对齐实测） */
export const SUBTITLES: { start: number; end: number; text: string }[] = [
  {
    start: sec(0.29),
    end: sec(3.1),
    text: "十二生肖背后,藏着一套古老计时体系。",
  },
  {
    start: sec(3.97),
    end: sec(10.65),
    text: "这套符号便是十二地支:子、丑、寅、卯、辰、巳、午、未、申、酉、戌、亥。",
  },
  {
    start: sec(11.18),
    end: sec(21.86),
    text: "地支区分五行,跟随四季轮转循环。寅卯属木、巳午属火、申酉属金、亥子属水、辰戌丑未属土。",
  },
  {
    start: sec(22.76),
    end: sec(28.28),
    text: "十二地支对应十二月、十二时辰与十二生肖,也是古人观察天地变化的基础模型。",
  },
  { start: sec(29.16), end: TIMING.V5_E, text: "天干区分万物特质,地支标定时空流转。" },
];
