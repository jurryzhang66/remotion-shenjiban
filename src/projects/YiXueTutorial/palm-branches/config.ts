/**
 * @module projects/YiXueTutorial/palm-branches/config
 * @description 十二地支掌视频:布局表 + 时序常量。
 *              时序按 public/Audio/12支地掌.mp3 实测配音对齐(总时长 68.99s = 2070 帧)。
 *              段间分隔由 silencedetect 的 ≥0.7s 大静音定位:
 *                32.97-33.94 (V3→V4)、43.53-44.37 (V4→V5)、53.02-53.81 (V5→V6)、59.13-59.99 (V6→V7)。
 *              段内每对关系的高亮时刻按静音点定位(小停顿为分隔)。
 * @deps lib/time, theme/layouts
 */
import { sec } from "../../../lib/time.ts";
import type { LayoutTable } from "../../../theme/layouts";

/** 布局表(横竖屏两套数值) */
export const LAYOUT: { portrait: LayoutTable; landscape: LayoutTable } = {
  landscape: {
    // 掌图区域(图片在画面中的相对位置与尺寸)
    // 横屏 Inspector 变换已固化：offset=(340,-35.2), scale=1.031。
    palmImgLeft: 420,
    palmImgTop: 24.8,
    palmImgWidth: 1113.48,
    palmImgHeight: 989.76,
    // 标注圆点半径
    nodeRadius: 38,
    // 标注汉字字号
    nodeFontSize: 30,
    // 标题
    titleFontSize: 72,
    subTitleFontSize: 26,
    titleY: -440,
    // 字幕
    subtitleTop: 60,
    subtitleFontSize: 28,
    subtitleLetterSpacing: 4,
    // 阶段标识
    stageTop: 60,
    stageLeft: 80,
    stageFontSize: 22,
    // 关系标签
    relationLabelFontSize: 32,
    relationLabelY: 1060,
    // 关系说明
    relationNoteFontSize: 22,
    relationNoteY: 1010,
    // 收尾
    footerBottom: 50,
    footerFontSize: 26,
    footerSubFontSize: 18,
    footerLetterSpacing: 16,
  },
  portrait: {
    palmImgLeft: 0,
    // 竖屏掌图在 Studio 中下移 284.8px；基准 top=100，因此实际 top=384.8。
    palmImgTop: 384.8,
    palmImgWidth: 1080,
    // shouzhang.jpg 是方形线稿；竖屏使用完整 1080×1080 区域，
    // 避免 object-fit contain + CSS 缩放导致节点与掌纹错位。
    palmImgHeight: 1080,
    nodeRadius: 42,
    nodeFontSize: 34,
    titleFontSize: 80,
    subTitleFontSize: 32,
    titleY: -700,
    subtitleTop: 90,
    subtitleFontSize: 36,
    subtitleLetterSpacing: 4,
    stageTop: 80,
    stageLeft: 60,
    stageFontSize: 32,
    relationLabelFontSize: 44,
    relationLabelY: 1820,
    relationNoteFontSize: 30,
    relationNoteY: 1760,
    footerBottom: 90,
    footerFontSize: 36,
    footerSubFontSize: 26,
    footerLetterSpacing: 16,
  },
};

/**
 * 时序(按配音实测对齐,总时长 68.99s = 2070 帧)。
 * 配音 7 段: 钩子 → 掌图介绍 → 六冲 → 六合 → 三刑 → 六害 → 收尾
 * 段间分隔由 silencedetect 大静音(≥0.7s)定位。
 *
 * 实测配音段:
 *   V1 [0 - 4.36s]      一分钟学会掐指一算。不用死记,伸出你的左掌。
 *   V2 [4.36 - 13.69s]  从食指根起:子、丑、寅、卯、辰、巳;跳到小指根回走:午、未、申、酉、戌、亥。
 *   V3 [13.69 - 33.94s] 六冲:子午冲、丑未冲、寅申冲、卯酉冲、辰戌冲、巳亥冲。隔掌相对,气场相反。
 *   V4 [33.94 - 44.37s] 六合:子丑合、寅亥合、卯戌合、辰酉合、巳申合、午未合。六对相合,阴阳相济。
 *   V5 [44.37 - 53.81s] 三刑:寅巳申无恩之刑;丑戌未恃势之刑;子卯无礼之刑;辰午酉亥自刑。
 *   V6 [53.81 - 59.99s] 六害:子未害、丑午害、寅巳害、卯辰害、申亥害、酉戌害。
 *   V7 [59.99 - 68.99s] 冲合刑害,四组关系尽在一掌。掌图在心,地支不乱。
 */
export const TIMING = {
  V1_S: 0,
  V1_E: sec(4.266),
  V2_S: sec(4.266),
  V2_E: sec(10.566),
  V3_S: sec(13.700),
  V3_E: sec(21.566),
  V4_S: sec(25.566),
  V4_E: sec(33.800),
  V5_S: sec(36.400),
  V5_E: sec(50.600),
  V6_S: sec(53.766),
  V6_E: sec(63.700),
  V7_S: sec(63.700),
  V7_E: sec(68.933),
};

/** 12 节点出现时刻:V2 段配音念到每个地支时的实测起点(按段内静音点对齐) */
export const NODE_STARTS = [
  sec(5.50),  // 子：字幕 5.500 开始
  sec(5.78),  // 丑
  sec(6.06),  // 寅
  sec(6.35),  // 卯
  sec(6.63),  // 辰
  sec(6.92),  // 巳：字幕 7.200 结束前
  sec(9.10),  // 午：第二句字幕开始
  sec(9.34),  // 未
  sec(9.59),  // 申
  sec(9.83),  // 酉
  sec(10.08), // 戌
  sec(10.32), // 亥：字幕 10.566 结束
];

/** 六冲高亮起点(按段内静音点:17.78/18.76/21.17/22.47/25.07/29.85 之前为念到时刻) */
export const CHONG_STARTS = [
  sec(13.70), sec(14.45), sec(15.37), sec(16.24), sec(17.12), sec(18.00),
];

/** 六合高亮起点(段内静音点 35.87/37.15/38.37/40.91 间隔分布,5 对占前 5 个静音后) */
export const HE_STARTS = [
  sec(25.57), sec(26.35), sec(27.13), sec(27.91), sec(28.69), sec(30.10),
];

/** 三刑高亮起点(段内 4 组,按静音点 47.27/49.00/49.89/53.02 分隔) */
export const XING_STARTS = [
  sec(36.40), sec(39.17), sec(41.60), sec(44.33),
];

/** 六害高亮起点(段内 6 对,按静音点 55.42/56.55/57.89/58.38/59.13 分隔) */
export const HAI_STARTS = [
  sec(53.77), sec(54.73), sec(55.70), sec(57.10), sec(58.10), sec(60.00),
];

/** 总帧数(68.99s × 30fps) */
export const TOTAL_FRAMES = 2070;

/** 布尔开关:true=导出本视频 SRT 字幕 */
export const EXPORT_SRT = true;
