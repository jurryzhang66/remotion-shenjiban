/**
 * @module data/palm-positions
 * @description 十二地支掌：12 地支在左手掌图上的归一化坐标 (0-1)。
 *              排布按传统口诀：从食指根起往上,跳中指根回走,再无名指往上,再小指回走。
 *              坐标系:左上角 (0,0),右下角 (1,1);以原图视觉为基准,横竖屏按比例缩放。
 *              坐标值需对照 public/img/shouzhang.jpg 实测微调,见 palm-positions.map.md。
 * @deps data/branches (BRANCHES 顺序: 子丑寅卯辰巳午未申酉戌亥)
 */

/** 单个地支在掌图上的归一化位置 */
export interface PalmPoint {
  /** 地支名(与 BRANCHES[i].name 对应) */
  name: string;
  /** 横向归一化坐标 0-1 */
  x: number;
  /** 纵向归一化坐标 0-1 */
  y: number;
  /** 所属手指,用于布局注释 */
  finger: "食指" | "中指" | "无名指" | "小指";
  /** 关节位置 */
  joint: "指根" | "中节" | "上节" | "指尖";
}

/**
 * 12 地支在左手掌的位置,顺序与 BRANCHES 一致(子丑寅卯辰巳午未申酉戌亥)。
 * 参考图排布(掌心朝自己):
 *   食指: 巳(上) → 辰(中) → 卯(下)，根部掌心为寅
 *   中指: 午(上)，掌心中心为丑
 *   无名指: 未(上)，掌心右侧为子
 *   小指: 申(上) → 酉(中) → 戌(下)，根部掌侧为亥
 * 坐标按 public/img/shouzhang.jpg 的 2000×2000 方形画布归一化，
 * 与竖屏掌图区域保持同一坐标系。
 */
export const PALM_POINTS: PalmPoint[] = [
  { name: "子", x: 0.6103, y: 0.5023, finger: "无名指", joint: "指根" },
  { name: "丑", x: 0.5147, y: 0.4739, finger: "中指", joint: "指根" },
  { name: "寅", x: 0.4278, y: 0.4916, finger: "食指", joint: "指根" },
  { name: "卯", x: 0.3977, y: 0.3942, finger: "食指", joint: "上节" },
  { name: "辰", x: 0.3765, y: 0.2861, finger: "食指", joint: "中节" },
  { name: "巳", x: 0.3446, y: 0.1745, finger: "食指", joint: "上节" },
  { name: "午", x: 0.5200, y: 0.0948, finger: "中指", joint: "上节" },
  { name: "未", x: 0.6528, y: 0.1426, finger: "无名指", joint: "上节" },
  { name: "申", x: 0.7910, y: 0.3304, finger: "小指", joint: "上节" },
  { name: "酉", x: 0.7627, y: 0.4048, finger: "小指", joint: "中节" },
  { name: "戌", x: 0.7361, y: 0.4845, finger: "小指", joint: "中节" },
  { name: "亥", x: 0.6883, y: 0.5625, finger: "小指", joint: "指根" },
];

/** 按地支名查坐标 */
export const getPalmPoint = (name: string): PalmPoint => {
  const p = PALM_POINTS.find((p) => p.name === name);
  if (!p) throw new Error(`未知地支: ${name}`);
  return p;
};

/** 按地支索引(BRANCHES 顺序)查坐标 */
export const getPalmPointByIndex = (i: number): PalmPoint => PALM_POINTS[i];
