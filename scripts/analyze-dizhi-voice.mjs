/**
 * 分析 十二地支.mp3 的语音能量与静音分布,辅助把动画时间轴对齐到配音
 * 输出:out/dizhi-voice-segments.json
 *
 * 用法: node scripts/analyze-dizhi-voice.mjs
 */
import { spawnSync } from "node:child_process";
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const projectRoot = resolve(import.meta.dirname, "..");
const audioPath = resolve(projectRoot, "public/十二地支.mp3");
const outPath = resolve(projectRoot, "out/dizhi-voice-segments.json");

if (!existsSync(audioPath)) {
  console.error(`找不到音频: ${audioPath}`);
  process.exit(1);
}

// ---------- 1) silencedetect: 静音段 ----------
const sil = spawnSync(
  "ffmpeg",
  ["-i", audioPath, "-af", "silencedetect=n=-45dB:d=0.12", "-f", "null", "-"],
  { encoding: "utf8" }
);
const silStarts = [];
const silEnds = [];
for (const line of (sil.stderr || "").split(/\r?\n/)) {
  let m = /silence_start:\s*([\d.]+)/.exec(line);
  if (m) silStarts.push(parseFloat(m[1]));
  m = /silence_end:\s*([\d.]+)/.exec(line);
  if (m) silEnds.push(parseFloat(m[1]));
}
const silences = silStarts.map((s, i) => ({
  start: s,
  end: silEnds[i] ?? 999,
  duration: (silEnds[i] ?? 999) - s,
}));

// ---------- 2) astats RMS 采样(每 0.1s) ----------
const r = spawnSync(
  "ffmpeg",
  [
    "-i", audioPath,
    "-af", "astats=metadata=1:reset=0.1,ametadata=print:key=lavfi.astats.1.RMS_level:file=-",
    "-f", "null", "-",
  ],
  { encoding: "utf8" }
);
const output = (r.stdout || "") + "\n" + (r.stderr || "");
const samples = [];
let curTime = 0;
for (const line of output.split(/\r?\n/)) {
  const tm = /pts_time:([\d.]+)/.exec(line);
  if (tm) curTime = parseFloat(tm[1]);
  const rm = /lavfi\.astats\.1\.RMS_level=(-?[\d.]+)/.exec(line);
  if (rm && Number.isFinite(parseFloat(rm[1]))) {
    samples.push({ time: curTime, rms: parseFloat(rm[1]) });
  }
}

// ---------- 3) 语音段(-32dB, 连续且时长>=0.3s) ----------
const threshold = -32;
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
    if (segEnd - segStart >= 0.3) {
      segments.push({ start: segStart, end: segEnd, duration: segEnd - segStart });
    }
  }
}
if (inSeg) {
  const segEnd = samples[samples.length - 1].time;
  if (segEnd - segStart >= 0.3) {
    segments.push({ start: segStart, end: segEnd, duration: segEnd - segStart });
  }
}

console.log("== 静音段(时长>0.3s) ==");
silences
  .filter((s) => s.duration > 0.3)
  .forEach((s, i) =>
    console.log(
      `  静音 ${i + 1}: ${s.start.toFixed(2)}s - ${s.end.toFixed(2)}s (${s.duration.toFixed(2)}s)`
    )
  );

console.log("\n== 语音段(-32dB, 时长>=0.3s) ==");
segments.forEach((s, i) =>
  console.log(
    `  段 ${i + 1}: ${s.start.toFixed(2)}s - ${s.end.toFixed(2)}s (${s.duration.toFixed(2)}s)`
  )
);

// ---------- 输出 JSON ----------
const outDir = resolve(outPath, "..");
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
writeFileSync(
  outPath,
  JSON.stringify(
    { silences: silences.filter((s) => s.duration > 0.3), segments },
    null,
    2
  ),
  "utf8"
);
console.log(`\n已输出: ${outPath}`);
