/**
 * @module components/shape/BarChart
 * @description BarChart 组件的 props 接口（调用说明书）。
 *              柱状图：柱子自底向上生长 + 数值标签，每根柱子按顺序逐个弹出，y 轴自动适配数据最大值。
 * @source 外部模板收编（RVE chart-animation.tsx，reactvideoeditor.com）
 */
export type BarChartProps = {
  /** 图表数据（x 按数组索引均匀分布） */
  data: { label: string; value: number }[];
  /** 图表标题（不传则不显示） */
  title?: string;
  /** 图表副标题（不传则不显示） */
  subtitle?: string;
  /** 柱子配色循环取用，默认通用图表色板 */
  barColors?: string[];
  /** 画布宽度，默认 900 */
  width?: number;
  /** 画布高度，默认 500 */
  height?: number;
  /** 卡片背景色（默认透明，由外层画面控制背景） */
  backgroundColor?: string;
  /** 卡片圆角，默认 16 */
  borderRadius?: number;
  /** 每根柱子的生长动画帧数，默认 15 */
  growDuration?: number;
  /** 柱子间错峰间隔帧数，默认 3 */
  stagger?: number;
};
