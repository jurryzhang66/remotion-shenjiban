/**
 * @module videos/tianyi-guiren/data
 * @description 天乙贵人视频：口诀表 + 字幕表
 * @deps lib/time, ./config
 */
import { sec } from "../../lib/time.ts";
import { TIMING } from "./config.ts";

const { V1_E, V2_S, V2_E, V3_S, V3_E, V4_S, V4_E, V5_S, V5_E, V6_S, V6_E, V7_S, V7_E } = TIMING;

/** 口诀 5 行：文本 + 对应地支节点组（高亮闪动）+ 配音实测起点 */
export const RULES: { text: string; indices: number[]; start: number }[] = [
  { text: "甲戊庚牛羊", indices: [1, 7], start: sec(12.864) }, // 丑未→牛羊
  { text: "乙己鼠猴乡", indices: [0, 8], start: sec(14.586) }, // 子申→鼠猴
  { text: "丙丁猪鸡位", indices: [11, 9], start: sec(16.36) }, // 亥酉→猪鸡
  { text: "壬癸兔蛇藏", indices: [3, 5], start: sec(18.452) }, // 卯巳→兔蛇
  { text: "六辛逢马虎", indices: [6, 2], start: sec(20.744) }, // 午寅→马虎
];

/** 旁白字幕（7 段，对齐实测） */
export const SUBTITLES: { start: number; end: number; text: string }[] = [
  { start: sec(0.34), end: V1_E, text: "贵人在哪里呢,为什么我就遇不上贵人呢。" },
  {
    start: V2_S,
    end: V2_E,
    text: "传统命理中的天乙贵人,不是天上掉下来的好运,是危难之时点拨相助的人和机缘。",
  },
  {
    start: V3_S,
    end: V3_E,
    text: "天乙贵人口诀:甲戊庚牛羊,乙己鼠猴乡,丙丁猪鸡位,壬癸兔蛇藏,六辛逢马虎,此是贵人方。",
  },
  {
    start: V4_S,
    end: V4_E,
    text: "子平八字看出生当日日干,民间说法看年干。日干为庚,贵人地支丑未,对应生肖牛羊;任意一柱见丑未即命带贵人。",
  },
  {
    start: V5_S,
    end: V5_E,
    text: "现实里碰到属牛属羊的人,也可能成为贵人,但这只是参考信号,不能单靠属相下定论。",
  },
  {
    start: V6_S,
    end: V6_E,
    text: "就算命局带天乙贵人,也不会凭空帮你。贵人只是机遇信号,自身要有积累才抓得住。",
  },
  { start: V7_S, end: V7_E, text: "水不润无根草,天不助无福人。" },
];
