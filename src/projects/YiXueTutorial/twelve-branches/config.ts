/**
 * @module projects/YiXueTutorial/twelve-branches/config
 * @description 十二地支视频：布局表 + 时序常量（按 public/十二地支.mp3 实测配音对齐）
 * @deps lib/time, theme/layouts
 */
import { sec } from "../../../lib/time.ts";
import type { LayoutTable } from "../../../theme/layouts";

/** 布局表（横竖屏两套数值） */
export const LAYOUT: { portrait: LayoutTable; landscape: LayoutTable } = {
  landscape: {
    RING_RADIUS: 320,
    NODE_RADIUS: 44,
    cyOffset: 60,
    titleYEnd: -440,
    subtitleTop: 170,
    footerBottom: 80,
    stageTop: 60,
    stageLeft: 80,
    titleFontSize: 96,
    subTitleFontSize: 28,
    subtitleFontSize: 28,
    footerFontSize: 26,
    footerSubFontSize: 18,
    stageFontSize: 22,
    annotationFontSize: 16,
    titleLetterSpacing: 12,
    subTitleLetterSpacing: 6,
    subtitleLetterSpacing: 4,
    footerLetterSpacing: 16,
  },
  portrait: {
    RING_RADIUS: 380,
    NODE_RADIUS: 36,
    cyOffset: 180,
    titleYEnd: -700,
    subtitleTop: 260,
    footerBottom: 140,
    stageTop: 80,
    stageLeft: 60,
    titleFontSize: 108,
    subTitleFontSize: 36,
    subtitleFontSize: 38,
    footerFontSize: 42,
    footerSubFontSize: 30,
    stageFontSize: 32,
    annotationFontSize: 22,
    titleLetterSpacing: 12,
    subTitleLetterSpacing: 6,
    subtitleLetterSpacing: 4,
    footerLetterSpacing: 16,
  },
};

/**
 * 时序（1020帧/30fps/34s）。ffmpeg silencedetect(-45dB,d=0.12) 实测：
 *   句1 [0.29-3.10s]  十二生肖背后,藏着一套古老计时体系。
 *   句2 [3.97-10.65s] 这套符号便是十二地支:子丑寅卯…
 *   句3 [11.18-21.86s] 地支区分五行…
 *   句4 [22.76-28.28s] 十二地支对应十二月、十二时辰与十二生肖…
 *   句5 [29.16-32.39s] 天干区分万物特质,地支标定时空流转。
 * 音频尾 32.71s → 总时长 34s（1020 帧）
 */
export const TIMING = {
  V1_S: 0,
  V1_E: sec(3.1),
  V2_S: sec(3.97),
  V2_E: sec(10.65),
  V3_S: sec(11.18),
  V3_E: sec(21.86),
  V4_S: sec(22.76),
  V4_E: sec(28.28),
  V5_S: sec(29.16),
  V5_E: 1020,
};

/** 12 节点出现时刻：配音逐个念到"子丑寅卯辰巳午未申酉戌亥"的实测起点(秒→帧) */
export const NODE_STARTS = [
  sec(5.64),
  sec(6.16),
  sec(6.68),
  sec(7.2),
  sec(7.72),
  sec(8.24),
  sec(8.38),
  sec(8.83),
  sec(9.29),
  sec(9.74),
  sec(10.19),
  sec(10.65),
];

/** 五行分组高亮起点：配音念到"寅卯属木 / 巳午属火 / 申酉属金 / 亥子属水 / 辰戌丑未属土"的实测起点 */
export const GROUP_STARTS = [sec(14.61), sec(15.97), sec(16.93), sec(18.28), sec(19.91)];

/** 总帧数 */
export const TOTAL_FRAMES = 1020;

/** 布尔开关：true=导出本视频 SRT 字幕（scripts/export-srt.mjs 读取；false=跳过） */
export const EXPORT_SRT = true;
