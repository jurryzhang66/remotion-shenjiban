/**
 * @module lib/circle
 * @description 圆环坐标/布局工具（十二地支等环形排布）
 * @deps 无
 */

export type Point = { x: number; y: number };

/**
 * 生成圆环上的 count 个坐标点，起点在正上方、顺时针排布。
 * @param cx 圆心 x
 * @param cy 圆心 y
 * @param r 半径
 * @param count 节点数
 */
export const getCirclePoints = (cx: number, cy: number, r: number, count: number): Point[] =>
  Array.from({ length: count }, (_, i) => {
    const rad = (Math.PI * 2 * i) / count - Math.PI / 2;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  });

/**
 * 数学角（度）→ SVG/屏幕坐标角。SVG 的 y 轴向下，数学角需取负。
 * 默认 0 度在正右方，angleDeg 顺时针为正。
 */
export const degToXY = (angleDeg: number, radius: number, cx: number, cy: number): Point => {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy - radius * Math.sin(rad) };
};
