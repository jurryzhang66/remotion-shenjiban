/**
 * @module scripts/render-video
 * @description 统一渲染管线（第 7 步）：由 renderConfig 驱动，一条命令完成
 *              MP4 渲染 + SRT 导出。烧录字幕 = renderConfig.includeSubtitles=true
 *              （作为画面一部分渲染）；SRT = renderConfig.exportSubtitleFile=true。
 *
 * 铁律 1（预览 ≠ 导出）：本脚本只负责导出，预览在 Remotion Studio / Player。
 * 铁律 2（积木不负责导出）：组件从不读此脚本，导出策略由项目级 renderConfig 统一管理。
 *
 * 用法:
 *   node scripts/render-video.mjs --composition MyComposition \
 *     --render-config '{"includeAudio":true,"includeSubtitles":true,"exportSubtitleFile":true}'
 *
 * 素材状态（删除/隐藏）：渲染前自动读取 public/render-state/<id>-state.json，
 *   存在则经 --props 注入组件（与预览端 fetch 同一数据源，保证行为一致）。
 *
 * 输出:
 *   out/<composition>.mp4        （视频）
 *   out/<composition>.srt        （exportSubtitleFile=true 时）
 *
 * @deps ../src/lib/srt.ts, ../src/config/subtitles.ts
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { segmentsToSrt } from "../src/lib/srt.ts";
import { SUBTITLE_SOURCES } from "../src/config/subtitles.ts";

const projectRoot = resolve(import.meta.dirname, "..");
const outDir = resolve(projectRoot, "out");
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

/** 解析命令行参数：--composition xxx --render-config '{...}' */
const parseArgs = (argv) => {
  const args = { composition: null, renderConfig: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--composition") args.composition = argv[++i];
    if (argv[i] === "--render-config") args.renderConfig = argv[++i];
  }
  return args;
};

/** 校验 renderConfig 三字段（与 src/types/render.ts 对齐） */
const validateRenderConfig = (raw) => {
  let rc;
  try {
    rc = JSON.parse(raw);
  } catch {
    console.error("[render-video] ✗ --render-config 不是合法 JSON");
    process.exit(1);
  }
  for (const key of ["includeAudio", "includeSubtitles", "exportSubtitleFile"]) {
    if (typeof rc[key] !== "boolean") {
      console.error(`[render-video] ✗ renderConfig.${key} 必须是 boolean，收到: ${rc[key]}`);
      process.exit(1);
    }
  }
  return rc;
};

const { composition, renderConfig: rawConfig } = parseArgs(process.argv.slice(2));
if (!composition) {
  console.error("[render-video] 用法: node scripts/render-video.mjs --composition <id> --render-config '<json>'");
  console.error(`            可选 composition: ${Object.keys(SUBTITLE_SOURCES).join(" / ")} 等`);
  process.exit(1);
}
const renderConfig = validateRenderConfig(rawConfig);

// 素材状态（删除/隐藏）：读 public/render-state/<id>-state.json，存在则注入 assetState
let assetState = null;
const assetStateFile = resolve(projectRoot, "public", "render-state", `${composition}-state.json`);
if (existsSync(assetStateFile)) {
  try {
    assetState = JSON.parse(readFileSync(assetStateFile, "utf8"));
    const disabled = Object.entries(assetState).filter(
      ([, s]) => s?.removed || s?.visible === false,
    ).length;
    console.log(`[render-video]   素材状态: ${disabled} 项被删除/隐藏`);
  } catch (e) {
    console.warn(`[render-video] ⚠ 素材状态解析失败，按默认全部渲染: ${e.message}`);
  }
}

const propsJson = JSON.stringify({ renderConfig, assetState });
const propsFile = resolve(outDir, `.render-config-${composition}.json`);
writeFileSync(propsFile, propsJson, "utf8");
const mp4Path = resolve(outDir, `${composition}.mp4`);

console.log(`[render-video] ▶ 渲染 ${composition}`);
console.log(`[render-video]   renderConfig = ${JSON.stringify(renderConfig)}`);
console.log(`[render-video]   --props = ${propsJson}`);

// Windows 下 npx.cmd 需经 cmd.exe 包装，避免 shell:true 的参数注入警告
const renderCmd = [
  "npx",
  "remotion",
  "render",
  "src/index.ts",
  composition,
  mp4Path,
  `--props=${propsFile}`,
].join(" ");
const result =
  process.platform === "win32"
    ? spawnSync("cmd.exe", ["/c", renderCmd], { cwd: projectRoot, stdio: "inherit" })
    : spawnSync("npx", ["remotion", "render", "src/index.ts", composition, mp4Path, `--props=${propsFile}`], {
        cwd: projectRoot,
        stdio: "inherit",
      });
// 临时 props 文件用完即删
rmSync(propsFile, { force: true });

if (result.status !== 0) {
  console.error("[render-video] ✗ 渲染失败，见上方日志");
  process.exit(result.status ?? 1);
}
console.log(`[render-video] ✓ MP4 → ${mp4Path}`);

// 导出 SRT（渲染管线产物，独立于画面）
if (renderConfig.exportSubtitleFile) {
  const segments = SUBTITLE_SOURCES[composition];
  if (!segments) {
    console.warn(`[render-video] ⚠ ${composition} 未在 config/subtitles.ts 登记字幕段，跳过 SRT`);
  } else {
    const srtPath = resolve(outDir, `${composition}.srt`);
    writeFileSync(srtPath, segmentsToSrt(segments), "utf8");
    console.log(`[render-video] ✓ SRT → ${srtPath}（${segments.length} 段）`);
  }
} else {
  console.log("[render-video]   exportSubtitleFile=false，跳过 SRT");
}

console.log("[render-video] 完成");
