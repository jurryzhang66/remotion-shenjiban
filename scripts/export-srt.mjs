/**
 * 批量导出 SRT 字幕（给剪映/Premiere 等剪辑软件）。
 *
 * 用法:
 *   node scripts/export-srt.mjs            # 导出所有 EXPORT_SRT=true 的视频
 *   node scripts/export-srt.mjs wuxing     # 只导出指定视频
 * 输出: out/<视频名>.srt
 *
 * 布尔开关（随时切换）: 各视频 config.ts 的 `EXPORT_SRT` —— true=导出, false=跳过
 * 字幕数据: 各视频 data.ts 的 `SUBTITLES`（与画面/配音对齐）
 * 新增视频: 在下面 VIDEOS 注册表加一行（同时各 config.ts 定义 EXPORT_SRT）
 */
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { segmentsToSrt } from "../src/lib/srt.ts";
import {
  SUBTITLES as wuxingSubtitles,
} from "../src/projects/YiXueTutorial/wuxing/data.ts";
import { EXPORT_SRT as WUXING_EXPORT } from "../src/projects/YiXueTutorial/wuxing/config.ts";
import {
  SUBTITLES as twelveSubtitles,
} from "../src/projects/YiXueTutorial/twelve-branches/data.ts";
import { EXPORT_SRT as TWELVE_EXPORT } from "../src/projects/YiXueTutorial/twelve-branches/config.ts";
import {
  SUBTITLES as guirenSubtitles,
} from "../src/videos/tianyi-guiren/data.ts";
import { EXPORT_SRT as GUIREN_EXPORT } from "../src/videos/tianyi-guiren/config.ts";

/** 视频注册表：名称 → { 字幕段, 开关 }（新增视频在此加一行） */
const VIDEOS = {
  wuxing: { subtitles: wuxingSubtitles, exportSrt: WUXING_EXPORT },
  twelveBranches: { subtitles: twelveSubtitles, exportSrt: TWELVE_EXPORT },
  tianyiGuiren: { subtitles: guirenSubtitles, exportSrt: GUIREN_EXPORT },
};

const projectRoot = resolve(import.meta.dirname, "..");
const outDir = resolve(projectRoot, "out");
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const only = process.argv[2];
if (only && !VIDEOS[only]) {
  console.error(`[export-srt] 未知视频: "${only}"（可选: ${Object.keys(VIDEOS).join(" / ")}）`);
  process.exit(1);
}
const targets = only ? { [only]: VIDEOS[only] } : VIDEOS;

let exported = 0;
let skipped = 0;
for (const [name, { subtitles, exportSrt }] of Object.entries(targets)) {
  if (!exportSrt) {
    console.log(`[export-srt] ⏭ ${name}: EXPORT_SRT=false，跳过`);
    skipped++;
    continue;
  }
  const outPath = resolve(outDir, `${name}.srt`);
  writeFileSync(outPath, segmentsToSrt(subtitles), "utf8");
  console.log(`[export-srt] ✓ ${name}: ${subtitles.length} 段 → ${outPath}`);
  exported++;
}
console.log(`[export-srt] 完成: 导出 ${exported}，跳过 ${skipped}`);
