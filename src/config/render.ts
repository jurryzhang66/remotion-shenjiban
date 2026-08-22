/**
 * @module config/render
 * @description 渲染管线配置（第一阶段最小占位）。
 *
 * 职责：
 * - 视频输出参数（格式 / 分辨率 / 帧率）
 * - 预览与导出的 RenderConfig 默认值（铁律 1：预览永远全开，导出按配置决定最终文件）
 * - Composition 参数化 schema（Studio 右侧可视化开关面板）
 *
 * 未来的 SRT 输出开关（exportSubtitleFile）由渲染脚本从这里读取，
 * 最终形态见 types/render.ts 中的注释。
 */
import { z } from "zod";
import type { RenderConfig } from "../types/render";

export type VideoFormat = "mp4" | "webm";

/** 视频输出参数（渲染脚本 npx remotion render 从这里读） */
export const VIDEO_OUTPUT = {
  format: "mp4" as VideoFormat,
  width: 1920,
  height: 1080,
  fps: 30,
} as const;

/** 预览默认 RenderConfig（铁律 1：Studio 预览永远全开） */
export const DEFAULT_RENDER_CONFIG: RenderConfig = {
  includeAudio: true,
  includeSubtitles: true,
  exportSubtitleFile: false,
};

/** 导出的默认 RenderConfig（实际导出时可用 CLI --props 覆盖） */
export const DEFAULT_EXPORT_RENDER_CONFIG: RenderConfig = {
  includeAudio: true,
  includeSubtitles: true,
  exportSubtitleFile: false,
};

/**
 * RenderConfig 的 zod schema：Composition 参数化的可视化开关面板。
 * Studio 右侧会出现三个复选框：音频 / 字幕 / 导出 SRT。
 */
export const renderConfigSchema = z.object({
  includeAudio: z.boolean(),
  includeSubtitles: z.boolean(),
  exportSubtitleFile: z.boolean(),
});
