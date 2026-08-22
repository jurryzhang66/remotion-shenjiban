/**
 * @module components/text/Subtitle
 * @description Subtitle 组件的 props 接口（调用说明书）。
 *              由调用方按淡入淡出计算 opacity，外层用 Sequence 控制时长。
 */
export type SubtitleProps = {
  /** 当前要显示的字幕文本（无则传 null/undefined，不渲染） */
  text?: string | null;
  /** 整体透明度 0~1（由调用方按淡入淡出计算） */
  opacity?: number;
  /** 字号 */
  fontSize?: number;
  /** 距顶部像素 */
  top?: number;
  /** 最大宽度比例 0~1 */
  maxWidthRatio?: number;
  /** 字间距 */
  letterSpacing?: number;
};
