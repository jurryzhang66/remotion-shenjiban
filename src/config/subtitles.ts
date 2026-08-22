/**
 * @module config/subtitles
 * @description 字幕源注册表：Composition id → 字幕段（{start,end,text}，秒）。
 *              供统一渲染管线 scripts/render-video.mjs 在 renderConfig.exportSubtitleFile=true 时生成 SRT。
 *              与各视频 data.ts 的 SUBTITLES 同源（画面/配音/字幕三者对齐）。
 *              新增视频：在此加一行。
 * @deps ../projects/*, ../videos/*
 */
import { SUBTITLES as wuxingSubtitles } from "../projects/YiXueTutorial/wuxing/data.ts";
import { SUBTITLES as twelveSubtitles } from "../projects/YiXueTutorial/twelve-branches/data.ts";
import { SUBTITLES as guirenSubtitles } from "../videos/tianyi-guiren/data.ts";

export type SubtitleSegment = { start: number; end: number; text: string };

/** Composition id → 字幕段（无字幕的视频无需登记） */
export const SUBTITLE_SOURCES: Record<string, SubtitleSegment[]> = {
  // 五行生克
  MyComposition: wuxingSubtitles,
  // 十二地支
  TwelveBranches: twelveSubtitles,
  // 天乙贵人（正式版）
  TianYiGuiRen: guirenSubtitles,
  // 天乙贵人（简化版：同一份配音/字幕）
  TianYiGuiRenAlt: guirenSubtitles,
};
