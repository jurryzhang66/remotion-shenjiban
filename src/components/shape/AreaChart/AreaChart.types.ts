/**
 * @module components/shape/AreaChart
 * @description AreaChart 组件的 props 接口（调用说明书）。
 *              面积图：左→右展开动画 + 数据点逐个弹出，y 轴自动适配数据最大值。
 * @source 外部模板收编（RVE area-chart.tsx，reactvideoeditor.com）
 */
export type AreaChartProps = {
  /** 图表数据（x 按数组索引均匀分布） */
  data: { label: string; value: number }[];
  /** 图表标题（不传则不显示） */
  title?: string;
  /** 折线颜色，默认取通用图表色板第一位 */
  lineColor?: string;
  /** 面积渐变主色（底部渐隐），默认同 lineColor */
  areaColor?: string;
  /** 画布宽度，默认 900 */
  width?: number;
  /** 画布高度，默认 500 */
  height?: number;
  /** 左→右展开动画帧数，默认 60 */
  revealDuration?: number;
  /** 数据点逐个弹出的总帧数，默认 data.length * 6 */
  pointsDuration?: number;
  /** 卡片背景色（默认透明，由外层画面控制背景） */
  backgroundColor?: string;
  /** 卡片圆角，默认 16 */
  borderRadius?: number;
};
