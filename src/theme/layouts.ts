/**
 * @module theme/layouts
 * @description 横/竖屏布局机制。每个视频在 config.ts 里定义自己的 portrait/landscape 两套数值，
 *              通过 getLayout() 按当前画面比例取一套。禁止在组件内自行判断横竖屏。
 * @deps 无
 */

/** 布局表：数值字段由各视频自定，因此用索引签名宽松定义 */
export type LayoutTable = Record<string, number>;

/**
 * 按画面宽高选择布局表。
 * @param layout 视频定义的 { portrait, landscape } 两套数值
 * @param width 画面宽
 * @param height 画面高
 */
export const getLayout = <T extends LayoutTable>(
  layout: { portrait: T; landscape: T },
  width: number,
  height: number,
): T => (width >= height ? layout.landscape : layout.portrait);
