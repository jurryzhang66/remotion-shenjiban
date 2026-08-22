/**
 * @module videos/tianyi-guiren/config
 * @description 天乙贵人视频：布局表 + 时序常量（按 public/guiren.mp3 实测配音对齐）
 * @deps lib/time, theme/layouts
 */
import { sec } from "../../lib/time.ts";
import type { LayoutTable } from "../../theme/layouts";

/** 布局表（竖屏为主，横屏兼容）。NODE_RADIUS 色圆半径 / AVATAR_SIZE 头像直径 */
export const LAYOUT: { portrait: LayoutTable; landscape: LayoutTable } = {
  portrait: {
    RING_RADIUS: 360,
    NODE_RADIUS: 40,
    AVATAR_SIZE: 44,
    AVATAR_SIZE_BIG: 70,
    cyOffset: 120,
    titleY: 360,
    centerTop: 620,
    panelTop: 1510,
    panelLeft: 150,
    hintTop: 1720,
    subtitleTop: 90,
    footerBottom: 150,
    titleFontSize: 92,
    centerFontSize: 76,
    panelFontSize: 42,
    hintFontSize: 40,
    subtitleFontSize: 34,
    noteFontSize: 40,
    dizhiFontSize: 22,
  },
  landscape: {
    RING_RADIUS: 330,
    NODE_RADIUS: 44,
    AVATAR_SIZE: 48,
    AVATAR_SIZE_BIG: 76,
    cyOffset: 80,
    titleY: 160,
    centerTop: 330,
    panelTop: 700,
    panelLeft: 1380,
    hintTop: 950,
    subtitleTop: 60,
    footerBottom: 80,
    titleFontSize: 80,
    centerFontSize: 64,
    panelFontSize: 34,
    hintFontSize: 34,
    subtitleFontSize: 30,
    noteFontSize: 34,
    dizhiFontSize: 22,
  },
};

/**
 * 时序（2430帧/30fps/81s）。silencedetect(-45dB,d=0.12) 实测：
 *   段1 标题      [0.338 - 2.843s]
 *   段2 机缘      [3.444 - 10.532s]
 *   段3 口诀圆环  [10.998 - 24.027s]
 *   段4 查法区分  [24.814 - 52.444s]  "举个例子"31.795  "庚→丑未牛羊"≈34.2
 *   段5 属相参考  [55.130 - 62.160s]
 *   段6 机遇积累  [63.471 - 73.511s]
 *   段7 收尾定格  [77.704 - 80.196s]  音频尾 80.823s
 */
export const TIMING = {
  V1_E: sec(2.84),
  V2_S: sec(3.44),
  V2_E: sec(10.53),
  V3_S: sec(10.998),
  V3_E: sec(24.027),
  V4_S: sec(24.814),
  V4_E: sec(52.444),
  V5_S: sec(55.13),
  V5_E: sec(62.16),
  V6_S: sec(63.471),
  V6_E: sec(73.511),
  V7_S: sec(77.704),
  V7_E: sec(80.196),
  /** 段4 牛羊(丑未)放大 70px 起点：配音讲"庚→贵人地支丑未,生肖牛羊" */
  OX_START: sec(34.2),
};

/** 总帧数 */
export const TOTAL_FRAMES = 2430;

/** 布尔开关：true=导出本视频 SRT 字幕（scripts/export-srt.mjs 读取；false=跳过） */
export const EXPORT_SRT = true;
