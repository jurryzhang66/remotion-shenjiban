/**
 * @module components/text/MatrixRain
 * @description MatrixRain 组件的 props 接口（调用说明书）。
 *              矩阵雨：字符列匀速下落 + 颜色随深度渐隐 + 蓝光投影，适配任意画布尺寸。
 * @source 外部模板收编（RVE matrix-rain.tsx，reactvideoeditor.com）
 */
export type MatrixRainProps = {
  /** 字符集，默认大写字母+数字+符号 */
  characters?: string;
  /** 字号，默认 25 */
  fontSize?: number;
  /** 字符颜色（透明度随下落深度渐隐，默认白） */
  color?: string;
  /** 投影光色，默认蓝 #3b82f6 */
  glowColor?: string;
  /** 背景渐变，默认深蓝 #0a1933 → #1e40af */
  backgroundColor?: string;
};
