/**
 * @module data/palm-relations
 * @description 十二地支掌四组关系:六冲、六合、三刑、六害。
 *              每组关系含参与的地支名列表 + 关系类型(用于连线配色与文字说明)。
 *              索引引用 BRANCHES 顺序(子=0, 丑=1, ..., 亥=11)。
 * @deps theme/colors (RELATION_COLORS 取色)
 */
import type { Wuxing } from "../theme/colors";

/** 四种关系类型 */
export type RelationType = "冲" | "合" | "刑" | "害";

/** 关系类型配色(与 PalmBranches.tsx 连线色一致) */
export const RELATION_COLORS: Record<RelationType, string> = {
  冲: "#D62828", // 红
  合: "#B8860B", // 金
  刑: "#7209b7", // 紫
  害: "#7A7A7A", // 灰
};

/** 关系类型中文全称(标题/说明用) */
export const RELATION_FULL_NAMES: Record<RelationType, string> = {
  冲: "六冲",
  合: "六合",
  刑: "三刑",
  害: "六害",
};

/** 关系类型简介(配音讲解时的副标题) */
export const RELATION_SUBTITLES: Record<RelationType, string> = {
  冲: "隔掌相对,气场相反",
  合: "六对相合,阴阳相济",
  刑: "刑者,扰也,主不顺",
  害: "穿者,暗中相阻",
};

/** 单条关系(成对或成组) */
export interface RelationEntry {
  /** 关系类型 */
  type: RelationType;
  /** 参与地支名(2 个为对,3 个为组) */
  branches: string[];
  /** 别名/注释(如"无恩之刑") */
  note?: string;
}

/** 六冲:正对相穿(子↔午,丑↔未,...) */
export const CHONGS: RelationEntry[] = [
  { type: "冲", branches: ["子", "午"] },
  { type: "冲", branches: ["丑", "未"] },
  { type: "冲", branches: ["寅", "申"] },
  { type: "冲", branches: ["卯", "酉"] },
  { type: "冲", branches: ["辰", "戌"] },
  { type: "冲", branches: ["巳", "亥"] },
];

/** 六合:横向成对相合 */
export const COMBINATIONS: RelationEntry[] = [
  { type: "合", branches: ["子", "丑"] },
  { type: "合", branches: ["寅", "亥"] },
  { type: "合", branches: ["卯", "戌"] },
  { type: "合", branches: ["辰", "酉"] },
  { type: "合", branches: ["巳", "申"] },
  { type: "合", branches: ["午", "未"] },
];

/** 三刑:四组(实际含一组为自刑) */
export const PUNISHMENTS: RelationEntry[] = [
  { type: "刑", branches: ["寅", "巳", "申"], note: "无恩之刑" },
  { type: "刑", branches: ["丑", "戌", "未"], note: "恃势之刑" },
  { type: "刑", branches: ["子", "卯"], note: "无礼之刑" },
  { type: "刑", branches: ["辰", "午", "酉", "亥"], note: "自刑" },
];

/** 六害(六穿) */
export const HARMONSIES: RelationEntry[] = [
  { type: "害", branches: ["子", "未"] },
  { type: "害", branches: ["丑", "午"] },
  { type: "害", branches: ["寅", "巳"] },
  { type: "害", branches: ["卯", "辰"] },
  { type: "害", branches: ["申", "亥"] },
  { type: "害", branches: ["酉", "戌"] },
];

/** 按讲解顺序汇总: 冲 → 合 → 刑 → 害 */
export const ALL_RELATIONS: { type: RelationType; entries: RelationEntry[] }[] = [
  { type: "冲", entries: CHONGS },
  { type: "合", entries: COMBINATIONS },
  { type: "刑", entries: PUNISHMENTS },
  { type: "害", entries: HARMONSIES },
];

/** 五行类型占位,避免 wuxing 未使用告警(预留未来配五行色) */
export type _WuxingRef = Wuxing;
