/**
 * @module types/assets
 * @description 素材清单（Manifest）与素材状态（AssetState）类型。
 *
 * 用途：支撑"分轨显示 / 删除 / 隐藏"能力。
 *  - manifest：每个 Composition 的素材清单（静态，随项目源码维护），
 *              定义素材的分组/名称/出现时间范围，供 3002 面板画轨道视图。
 *  - assetState：素材的编辑状态（动态，由 3002 面板持久化到
 *              public/render-state/<compositionId>-state.json）。
 *
 * 渲染规则（同时作用于预览与导出）：
 *   素材默认开启；assetState 中该素材 visible===false 或 removed===true 时跳过渲染。
 *
 * 与 RenderConfig 的边界（铁律）：
 *   RenderConfig 是"导出配置"（含不音频/字幕/烧录/SRT），只影响导出；
 *   素材状态是"编辑状态"（删除/隐藏具体素材），预览和导出都生效。
 */

/** 素材所属轨道分组（面板轨道视图按此分组展示） */
export type AssetType = "visual" | "text" | "subtitle" | "audio";

/** 素材清单条目（面板展示用；时间范围取近似值，单位秒） */
export type AssetDef = {
  /** 唯一 id（组件渲染时按此 id 查询状态） */
  id: string;
  /** 展示名 */
  name: string;
  /** 轨道分组 */
  type: AssetType;
  /** 开始时间（秒） */
  start: number;
  /** 结束时间（秒） */
  end: number;
};

/** 单个素材的编辑状态 */
export type AssetStateEntry = {
  /** 隐藏：素材仍在清单中，但不渲染 */
  visible?: boolean;
  /** 删除：素材从清单中移除，不渲染 */
  removed?: boolean;
};

/** 素材状态表：素材 id → 状态。不存在 = 默认开启 */
export type AssetState = Record<string, AssetStateEntry>;
