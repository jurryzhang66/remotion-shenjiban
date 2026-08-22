/**
 * @module lib/useAssetState
 * @description 读取素材编辑状态（AssetState）的 Hook。
 *
 * 双通道读取（保证预览与导出行为一致）：
 *  - 导出：render-video.mjs 渲染前读取 public/render-state/<id>-state.json，
 *          通过 --props 注入 getInputProps().assetState，本 Hook 直接取用。
 *  - 预览：Studio 浏览器环境，本 Hook fetch staticFile("render-state/<id>-state.json")。
 *          文件不存在（未做过任何删除/隐藏）→ 返回 null → 素材全开。
 *
 * 调用方约定：组件渲染时用 isAssetOn(state, assetId) 判断某素材是否渲染。
 */
import { getInputProps, staticFile } from "remotion";
import { useEffect, useState } from "react";
import type { AssetState } from "../types/assets";

export const useAssetState = (compositionId: string): AssetState | null => {
  // 导出模式：props 已注入 assetState → 直接使用，不再 fetch
  const [state, setState] = useState<AssetState | null>(() => {
    const p = (getInputProps() ?? {}) as { assetState?: AssetState };
    return p.assetState ?? null;
  });

  useEffect(() => {
    if (state) return; // 已由导出 props 提供，无需网络拉取
    let alive = true;
    fetch(staticFile(`render-state/${compositionId}-state.json`))
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => {
        if (alive) setState(s ?? null);
      })
      .catch(() => {
        if (alive) setState(null);
      });
    return () => {
      alive = false;
    };
    // 依赖仅 compositionId：state 从 null 变为非 null 后不再重跑
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compositionId]);

  return state;
};

/** 素材是否渲染：无状态 → true；removed 或 visible=false → false */
export const isAssetOn = (state: AssetState | null, id: string): boolean => {
  if (!state) return true;
  const entry = state[id];
  if (!entry) return true;
  return entry.removed !== true && entry.visible !== false;
};
