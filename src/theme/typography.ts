/**
 * @module theme/typography
 * @description 全局字体规范
 * @deps 无
 */

/** 主字体族：系统黑体优先，回退 serif 保证中文字符渲染 */
export const FONT_FAMILY =
  "'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', 'Source Han Sans SC', 'Hiragino Sans GB', sans-serif";

/** 标题字体（若后续接入本地中文字体包，在此统一替换） */
export const FONT_FAMILY_TITLE = FONT_FAMILY;
