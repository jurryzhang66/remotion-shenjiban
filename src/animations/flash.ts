/**
 * @module animations/flash
 * @description 通用闪烁动画函数（纯函数，无 JSX）
 * @deps 无
 */

/** 单次闪烁"亮"的帧数 */
export const FLASH_ON = 8;
/** 单次闪烁"灭"的帧数 */
export const FLASH_OFF = 6;
/** 完整"闪 3 下"的总帧数 */
export const FLASH_TOTAL = 3 * (FLASH_ON + FLASH_OFF);

/**
 * 原地"闪 3 下"的发光强度曲线：亮-灭循环 3 次后归零。
 * @param frame 当前帧
 * @param start 开始帧
 * @param count 闪烁次数（默认 3）
 * @returns 0~1 的发光强度
 */
export const flash3 = (frame: number, start: number, count = 3): number => {
  const total = count * (FLASH_ON + FLASH_OFF);
  const t = frame - start;
  if (t < 0 || t >= total) return 0;
  const phase = t % (FLASH_ON + FLASH_OFF);
  if (phase >= FLASH_ON) return 0;
  return Math.min(1, phase / 2);
};

/**
 * 通用淡入淡出（clamp）：给定 [start, peak, fadeStart, end] 四段时间轴，
 * 返回 0~1 的透明度曲线。
 */
export const fadeInOut = (
  frame: number,
  s: [number, number, number, number],
): number => {
  const [a, b, c, d] = s;
  if (frame < a || frame > d) return 0;
  if (frame < b) return (frame - a) / (b - a);
  if (frame < c) return 1;
  return 1 - (frame - c) / (d - c);
};
