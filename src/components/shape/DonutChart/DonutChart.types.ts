/**
 * @module components/shape/DonutChart
 * @description DonutChart 组件的 props 接口（调用说明书）。
 *              环形图：分段圆环逐个展开 + 中心数字滚动 + 底部图例渐显。
 * @source 外部模板收编（RVE donut-chart.tsx，reactvideoeditor.com）
 */
export type DonutChartSegment = {
  label: string;
  value: number;
  /** 分段颜色，默认按 CHART_COLORS 循环取用 */
  color?: string;
};

export type DonutChartProps = {
  /** 环形图分段数据 */
  segments: DonutChartSegment[];
  /** 图表标题（不传则不显示） */
  title?: string;
  /** 中心大数字（默认 = 第一段 value，并做 0→值 滚动动画） */
  centerValue?: number;
  /** 中心小字（默认不显示） */
  centerLabel?: string;
  /** 画布宽度，默认 600 */
  width?: number;
  /** 画布高度，默认 520 */
  height?: number;
  /** 圆环半径，默认 120 */
  radius?: number;
  /** 圆环线宽，默认 20 */
  strokeWidth?: number;
  /** 卡片背景色（默认透明，由外层画面控制背景） */
  backgroundColor?: string;
  /** 卡片圆角，默认 16 */
  borderRadius?: number;
  /** 分段错峰间隔帧数，默认 12 */
  stagger?: number;
  /** 单段展开动画帧数，默认 20 */
  growDuration?: number;
};
