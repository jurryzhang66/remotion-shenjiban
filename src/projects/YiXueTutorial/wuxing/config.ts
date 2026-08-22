/**
 * @module projects/YiXueTutorial/wuxing/config
 * @description 五行生克视频：布局表 + 时序常量（按 public/wuxin.mp3 实测配音对齐）
 * @deps lib/time, theme/layouts
 */
import { sec } from "../../../lib/time.ts";
import type { LayoutTable } from "../../../theme/layouts";

/** 布局表（横竖屏两套数值） */
export const LAYOUT: { portrait: LayoutTable; landscape: LayoutTable } = {
  landscape: {
    PENTAGON_RADIUS: 300,
    NODE_RADIUS: 58,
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
    titleLetterSpacing: 12,
    subTitleLetterSpacing: 6,
    subtitleLetterSpacing: 4,
    footerLetterSpacing: 16,
  },
  portrait: {
    PENTAGON_RADIUS: 330,
    NODE_RADIUS: 66,
    cyOffset: 200,
    titleYEnd: -760,
    subtitleTop: 220,
    footerBottom: 160,
    stageTop: 80,
    stageLeft: 60,
    titleFontSize: 112,
    subTitleFontSize: 38,
    subtitleFontSize: 40,
    footerFontSize: 42,
    footerSubFontSize: 30,
    stageFontSize: 32,
    titleLetterSpacing: 12,
    subTitleLetterSpacing: 6,
    subtitleLetterSpacing: 4,
    footerLetterSpacing: 16,
  },
};

/**
 * 时序（900帧/30fps/30s）。ffmpeg silencedetect 实测：
 *   段1 [0.32-2.94s]  看懂五行,就读懂了世间平衡之道。
 *   段2 [3.30-8.88s]  古人以木火土金水,概括天地万物的五种基本属性。
 *   段3 [9.27-16.05s] 五行相生,循环滋养…（相生箭头）
 *   段4 [17.27-23.80s] 五行相克,相互制衡…（相克箭头）
 *   段5 [25.33-30.00s] 相生为助,相克为制…（收尾）
 */
export const TIMING = {
  V1_S: sec(0.32),
  V1_E: sec(2.94),
  V3_S: sec(9.27),
  V3_E: sec(16.05),
  V4_S: sec(17.27),
  V4_E: sec(23.8),
  V5_S: sec(25.33),
  V5_E: sec(30.0),
};

/** 节点：配音念到"木/火/土/金/水"的实测时刻 */
export const NODE_STARTS = [sec(4.37), sec(4.93), sec(5.61), sec(6.04), sec(6.64)];
/** 相生箭头："木生火/火生土/土生金/金生水/水生木"的实测时刻 */
export const SHENG_STARTS = [sec(11.04), sec(11.85), sec(12.61), sec(13.38), sec(14.15)];
/** 相克箭头："木克土/土克水/水克火/火克金/金克木"的实测时刻 */
export const KE_STARTS = [sec(19.33), sec(20.79), sec(21.63), sec(22.33), sec(23.02)];

/** 总帧数 */
export const TOTAL_FRAMES = 900;

/** 布尔开关：true=导出本视频 SRT 字幕（scripts/export-srt.mjs 读取；false=跳过） */
export const EXPORT_SRT = true;
