/**
 * @module data/stems
 * @description 十天干共享数据：天干表 + 五行归属。
 *              天乙贵人/十天干科普/干支纪年等视频共用，禁止各自复制。
 * @deps theme/colors (Wuxing 类型)
 */
import type { Wuxing } from "../theme/colors";

/** 单个天干信息 */
export interface StemInfo {
  /** 天干汉字（甲乙丙丁戊己庚辛壬癸） */
  name: string;
  /** 五行属性：甲乙木、丙丁火、戊己土、庚辛金、壬癸水 */
  wuxing: Wuxing;
}

/** 十天干表（顺序：甲→癸） */
export const STEMS: StemInfo[] = [
  { name: "甲", wuxing: "木" },
  { name: "乙", wuxing: "木" },
  { name: "丙", wuxing: "火" },
  { name: "丁", wuxing: "火" },
  { name: "戊", wuxing: "土" },
  { name: "己", wuxing: "土" },
  { name: "庚", wuxing: "金" },
  { name: "辛", wuxing: "金" },
  { name: "壬", wuxing: "水" },
  { name: "癸", wuxing: "水" },
];
