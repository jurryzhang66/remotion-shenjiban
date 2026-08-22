/**
 * @module components/text/CountdownTimer
 * @description CountdownTimer 组件的 props 接口（调用说明书）。
 *              倒计时：数字逐个 spring 弹出、淡入淡出，最后一个标签可配 GO 渐变。
 * @source 外部模板收编（RVE countdown-timer.tsx，reactvideoeditor.com）
 */
export type CountdownTimerProps = {
  /** 倒计时文案序列，默认 ["5","4","3","2","1","GO"] */
  numbers?: string[];
  /** 每个数字停留秒数，默认 0.8 */
  secondsPerNumber?: number;
  /** 数字字号，默认 10rem（GO 默认 8rem） */
  fontSize?: number;
  /** 最后一个标签是否应用渐变（默认 GO 有渐变，其余无） */
  goGradient?: boolean;
  /** 渐变起止色，默认蓝紫 #3b82f6 → #7209b7 */
  goGradientColors?: [string, string];
  /** 默认文字颜色（非渐变时），默认 #fff */
  color?: string;
  /** 背景色，默认 #111827 */
  backgroundColor?: string;
};
