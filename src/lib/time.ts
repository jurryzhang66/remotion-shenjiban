/**
 * @module lib/time
 * @description 时间/帧换算工具。配音对齐时间点一律用 sec() 换算，禁止硬编码帧号。
 * @deps 无
 */

/** 秒 → 帧（按 30fps 取整） */
export const sec = (s: number) => Math.round(s * 30);

/** 帧 → 秒 */
export const frameToSec = (frame: number) => frame / 30;
