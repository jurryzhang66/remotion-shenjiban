/**
 * @module data/branches
 * @description 十二地支共享数据：地支表 + 生肖头像映射。
 *              十二地支/天乙贵人等视频共用，禁止各自复制。
 * @deps theme/colors (Wuxing 类型)
 */
import type { Wuxing } from "../theme/colors";

/** 单个地支节点信息 */
export interface BranchInfo {
  /** 地支汉字（子丑寅卯…） */
  name: string;
  /** 五行属性 */
  wuxing: Wuxing;
  /** 数学角（度）：0° 正右、逆时针正向；SVG 渲染时 y 取负 */
  angleDeg: number;
  /** 对应时辰（现代时间） */
  hour: string;
  /** 对应农历月份 */
  month: string;
  /** 对应生肖 */
  zodiac: string;
}

/** 十二地支表：子从正上（数学 90°）开始，每 30° 一个，顺时针排布 */
export const BRANCHES: BranchInfo[] = [
  { name: "子", wuxing: "水", angleDeg: 90, hour: "23–1时", month: "冬月", zodiac: "鼠" },
  { name: "丑", wuxing: "土", angleDeg: 60, hour: "1–3时", month: "腊月", zodiac: "牛" },
  { name: "寅", wuxing: "木", angleDeg: 30, hour: "3–5时", month: "正月", zodiac: "虎" },
  { name: "卯", wuxing: "木", angleDeg: 0, hour: "5–7时", month: "二月", zodiac: "兔" },
  { name: "辰", wuxing: "土", angleDeg: -30, hour: "7–9时", month: "三月", zodiac: "龙" },
  { name: "巳", wuxing: "火", angleDeg: -60, hour: "9–11时", month: "四月", zodiac: "蛇" },
  { name: "午", wuxing: "火", angleDeg: -90, hour: "11–13时", month: "五月", zodiac: "马" },
  { name: "未", wuxing: "土", angleDeg: -120, hour: "13–15时", month: "六月", zodiac: "羊" },
  { name: "申", wuxing: "金", angleDeg: -150, hour: "15–17时", month: "七月", zodiac: "猴" },
  { name: "酉", wuxing: "金", angleDeg: 180, hour: "17–19时", month: "八月", zodiac: "鸡" },
  { name: "戌", wuxing: "土", angleDeg: 150, hour: "19–21时", month: "九月", zodiac: "狗" },
  { name: "亥", wuxing: "水", angleDeg: 120, hour: "21–23时", month: "十月", zodiac: "猪" },
];

/** 去水印生肖头像目录（public/images 下） */
export const AVATAR_DIR = "12shengxiao-clean";

/**
 * 生肖 → 头像文件名。缺"鼠"→ null，用色圆+地支字兜底。
 * 文件名含中文，通过 staticFile() 引用（Remotion 支持 UTF-8 路径）。
 */
export const AVATAR_FILES: Record<string, string | null> = {
  鼠: null,
  牛: "牛.png",
  虎: "虎.png",
  兔: "兔.png",
  龙: "龙.png",
  蛇: "蛇.png",
  马: "马.png",
  羊: "羊.png",
  猴: "猴.png",
  鸡: "鸡.png",
  狗: "狗.png",
  猪: "猪.png",
};

/** 节点 i 的圆心坐标（按 BRANCHES[i].angleDeg 换算，SVG y 向下取负） */
export const getBranchPosition = (
  i: number,
  cx: number,
  cy: number,
  radius: number,
): { x: number; y: number } => {
  const b = BRANCHES[i];
  const rad = (b.angleDeg * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy - radius * Math.sin(rad) };
};
