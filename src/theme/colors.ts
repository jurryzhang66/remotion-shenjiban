/**
 * @module theme/colors
 * @description 全局配色：五行生克/十二地支/天乙贵人系列统一画风
 * @deps 无
 */

/** 浅米白背景 */
export const BG_COLOR = "#F8F5EE";
/** 主文字色 */
export const TEXT_DARK = "#2A2A2A";
/** 副文字色 */
export const TEXT_LIGHT = "#7A7A7A";
/** 贵人/强调金色 */
export const GOLD = "#B8860B";

/** 五行类型 */
export type Wuxing = "木" | "火" | "土" | "金" | "水";

/** 五行配色（唯一来源，视频内禁止硬编码）——传统五色：青/赤/黄/白/玄黑 */
export const WUXING_COLORS: Record<Wuxing, string> = {
  木: "#00A050", // 青（东方，传统青绿）
  火: "#D62828", // 赤（南方，传统朱红）
  土: "#D4A017", // 黄（中央，传统土黄）
  金: "#FFFFFF", // 白（西方，传统白金）
  水: "#1A1A1A", // 玄黑（北方，传统玄）
};

/**
 * 五行色圆底上的文字颜色：金/土为浅底 → 深色字；其余（青/赤/黑）→ 白字。
 * 金=白、土=黄后白色文字会看不清，圆底上的字一律用它取色。
 */
export const wuxingTextColor = (w: Wuxing): string =>
  w === "金" || w === "土" ? TEXT_DARK : "#FFFFFF";

/**
 * 浅色背景上的五行色文字颜色：金/土太浅（不可见）→ 深色字；其余保持五行本色。
 * 用于"文字直接以五行色着色"的场景（如生肖/标签标注）。
 */
export const wuxingOnLight = (w: Wuxing): string =>
  w === "金" || w === "土" ? TEXT_DARK : WUXING_COLORS[w];

/** 兼容旧写法的字符串索引表 */
export const COLORS: Record<string, string> = WUXING_COLORS;

/** 通用图表色板（数据可视化积木默认配色，可被 props 覆盖；非易学主题，供全项目图表类积木共用） */
export const CHART_COLORS: string[] = [
  "#4361ee",
  "#7209b7",
  "#f72585",
  "#4cc9f0",
  "#4895ef",
  "#560bad",
  "#b5179e",
  "#f15bb5",
  "#00b4d8",
  "#06d6a0",
];
