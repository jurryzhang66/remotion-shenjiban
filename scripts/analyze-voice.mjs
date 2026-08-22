/**
 * 分析 wuxin.mp3 的语音能量,识别每句配音的精确起止时间
 * 输出:out/voice-segments.json
 *
 * 原理:用 ffmpeg 计算音频每 0.1 秒的 RMS 能量,找出"有声音"的连续段
 * 然后匹配到 5 句固定文案,生成精确时间戳
 *
 * 用法: node scripts/analyze-voice.mjs
 */
import { spawnSync } from "node:child_process";
import { writeFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const projectRoot = resolve(import.meta.dirname, "..");
const audioPath = resolve(projectRoot, "out/wuxin.mp3");
const outPath = resolve(projectRoot, "out/voice-segments.json");

if (!existsSync(audioPath)) {
  console.error(`[analyze-voice] 找不到音频: ${audioPath}`);
  process.exit(1);
}

// 用 ffmpeg astats 滤镜,每 0.1 秒输出一次 RMS 能量
// 然后解析输出,找出能量高于阈值的连续段
console.log("[analyze-voice] 分析音频能量曲线...");

// 方案:用 astats 滤镜 + metadata 输出
// 输出格式: lavfi.astats.1.RMS_level=-30.5
const r = spawnSync(
  "ffmpeg",
  [
    "-i", audioPath,
    "-af", "astats=metadata=1:reset=0.1,ametadata=print:key=lavfi.astats.1.RMS_level:file=-",
    "-f", "null", "-"
  ],
  { encoding: "utf8" }
);

// 输出在 stderr(stdout 是 print 文件)
const stderr = r.stderr || "";
const stdout = r.stdout || "";
const output = stdout + "\n" + stderr;

// 解析 astats 输出,格式是每段类似:
// frame:1    pts:1       pts_time:0.1
// lavfi.astats.1.RMS_level=-30.5
// 收集 pts_time 和 RMS_level
const samples = [];
const lines = output.split(/\r?\n/);
let curTime = 0;
for (const line of lines) {
  const tm = /pts_time:([\d.]+)/.exec(line);
  if (tm) {
    curTime = parseFloat(tm[1]);
  }
  const rm = /lavfi\.astats\.1\.RMS_level=(-?[\d.]+)/.exec(line);
  if (rm) {
    const level = parseFloat(rm[1]);
    if (Number.isFinite(level)) {
      samples.push({ time: curTime, rms: level });
    }
  }
}

console.log(`[analyze-voice] 采样 ${samples.length} 个能量点`);

if (samples.length < 10) {
  console.error("[analyze-voice] 能量采样不足,改用 silencedetect 方案");
  process.exit(1);
}

// 找阈值:能量直方图的双峰分布,取中点
const sortedRms = samples.map((s) => s.rms).sort((a, b) => a - b);
// 安静段大约在 -50 ~ -35 dB,语音段 -25 ~ -10 dB
// 用 -32 dB 作为阈值(略低于安静段最高点)
const threshold = -32;

// 找连续段:RMS > threshold 的连续区间
const segments = [];
let inSeg = false;
let segStart = 0;
for (let i = 0; i < samples.length; i++) {
  const s = samples[i];
  if (s.rms > threshold && !inSeg) {
    inSeg = true;
    segStart = s.time;
  } else if (s.rms <= threshold && inSeg) {
    inSeg = false;
    const segEnd = samples[i - 1]?.time ?? s.time;
    const dur = segEnd - segStart;
    // 过滤太短的段(<0.3s 算噪音)
    if (dur >= 0.3) {
      segments.push({ start: segStart, end: segEnd, duration: dur });
    }
  }
}
// 收尾
if (inSeg) {
  const segEnd = samples[samples.length - 1].time;
  const dur = segEnd - segStart;
  if (dur >= 0.3) {
    segments.push({ start: segStart, end: segEnd, duration: dur });
  }
}

console.log(`[analyze-voice] 识别到 ${segments.length} 个语音段`);
console.log("[analyze-voice] 详情:");
segments.forEach((s, i) => {
  console.log(`  段 ${i + 1}: ${s.start.toFixed(2)}s - ${s.end.toFixed(2)}s  (时长 ${s.duration.toFixed(2)}s)`);
});

// 5 句固定文案
const TEXTS = [
  "看懂五行,就读懂了世间平衡之道。",
  "古人以木、火、土、金、水,概括天地万物的五种基本属性。",
  "五行相生,循环滋养。木生火,火生土,土生金,金生水,水生木,生生不息。",
  "五行相克,相互制衡。木克土,土克水,水克火,火克金,金克木,维持平衡。",
  "相生为助,相克为制,一滋一制,构成万物运行的底层规律。",
];

// 如果识别到的段数 ≠ 5,提示用户
if (segments.length !== TEXTS.length) {
  console.warn(`[analyze-voice] ⚠ 警告:识别到 ${segments.length} 段,但文案有 ${TEXTS.length} 段`);
  console.warn("[analyze-voice] 可能原因:");
  console.warn("  - 某些段被静音分隔成多段(可调整阈值)");
  console.warn("  - 句间停顿太长被识别为静音");
  console.warn("[analyze-voice] 仍输出识别结果,但请人工核对");
}

// 按顺序匹配文案
const matched = segments.slice(0, TEXTS.length).map((s, i) => ({
  index: i,
  text: TEXTS[i],
  start: s.start,
  end: s.end,
  duration: s.duration,
}));

// 输出 JSON
const outDir = resolve(outPath, "..");
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, JSON.stringify(matched, null, 2), "utf8");
console.log(`\n[analyze-voice] 已输出: ${outPath}`);
console.log("[analyze-voice] 接下来运行 node scripts/apply-voice-timing.mjs 同步画面时间戳");
