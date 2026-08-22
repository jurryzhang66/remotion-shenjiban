/**
 * @module projects/YiXueTutorial/wuxing/data
 * @description 五行生克视频：五行数据 + 相生/相克关系 + 字幕表
 * @deps theme/colors, lib/time, ./config
 */
import type { Wuxing } from "../../../theme/colors";
import { WUXING_COLORS } from "../../../theme/colors.ts";
import { sec } from "../../../lib/time.ts";
import { TIMING } from "./config.ts";

/** 五行节点：按正五边形顶点顺序（顶点在上），木上/火右上/土右下/金左下/水左上 */
export interface ElementInfo {
  name: Wuxing;
  color: string;
  /** 在五边形中的角度（0° 正右，逆时针正向） */
  angleDeg: number;
}

export const ELEMENTS: ElementInfo[] = [
  { name: "木", color: WUXING_COLORS.木, angleDeg: 90 },
  { name: "火", color: WUXING_COLORS.火, angleDeg: 18 },
  { name: "土", color: WUXING_COLORS.土, angleDeg: -54 },
  { name: "金", color: WUXING_COLORS.金, angleDeg: -126 },
  { name: "水", color: WUXING_COLORS.水, angleDeg: 162 },
];

/** 相生顺序（实线）：木→火→土→金→水→木 */
export const SHENG_PAIRS: [number, number][] = [
  [0, 1], // 木生火
  [1, 2], // 火生土
  [2, 3], // 土生金
  [3, 4], // 金生水
  [4, 0], // 水生木
];
export const SHENG_LABELS = ["木生火", "火生土", "土生金", "金生水", "水生木"];

/** 相克顺序（虚线）：木→土→水→火→金→木 */
export const KE_PAIRS: [number, number][] = [
  [0, 2], // 木克土
  [2, 4], // 土克水
  [4, 1], // 水克火
  [1, 3], // 火克金
  [3, 0], // 金克木
];
export const KE_LABELS = ["木克土", "土克水", "水克火", "火克金", "金克木"];

/** 旁白字幕（5 段，对齐实测） */
export const SUBTITLES: { start: number; end: number; text: string }[] = [
  { start: sec(0.33), end: sec(2.93), text: "看懂五行,就读懂了世间平衡之道。" },
  {
    start: sec(3.3),
    end: sec(8.87),
    text: "古人以木、火、土、金、水,概括天地万物的五种基本属性。",
  },
  {
    start: sec(9.27),
    end: sec(16.04),
    text: "五行相生,循环滋养。木生火,火生土,土生金,金生水,水生木,生生不息。",
  },
  {
    start: sec(17.27),
    end: sec(23.8),
    text: "五行相克,相互制衡。木克土,土克水,水克火,火克金,金克木,维持平衡。",
  },
  { start: sec(25.33), end: TIMING.V5_E, text: "相生为助,相克为制,一滋一制,构成万物运行的底层规律。" },
];
