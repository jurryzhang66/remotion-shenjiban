/**
 * 生成五行生克视频的旁白音频 (narration.mp3)
 *
 * 方案优先级:
 *   1) Edge TTS 在线 (需联网,微软免费 TTS,音质好,中文支持完美)
 *   2) PowerShell SAPI (Windows 自带,需安装中文语音包,音质一般)
 *
 * 用法: node scripts/gen-narration.mjs
 * 输出: src/narration.mp3
 *
 * 时序严格对齐动画(30fps, 总 900 帧 = 30 秒):
 *   [0-3s]    无旁白
 *   [3-9s]    古人以木、火、土、金、水,概括天地万物的五种基本属性。
 *   [9-17s]   五行相生,循环滋养。木生火,火生土,土生金,金生水,水生木,生生不息。
 *   [17-25s]  五行相克,相互制衡。木克土,土克水,水克火,火克金,金克木,维持平衡。
 *   [25-30s]  相生为助,相克为制,一滋一制,构成万物运行的底层规律。
 *
 * Edge TTS 用法: pip install edge-tts
 *   edge-tts --voice zh-CN-YunxiNeural --rate=-10% --text "..." --write-media out.mp3
 */
import { existsSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import os from "node:os";

// edge-tts 可能装到 Scripts 目录,不在 PATH,优先用绝对路径
const EDGE_TTS_CMD = (() => {
  if (process.platform === "win32") {
    const p = resolve(os.homedir(), "AppData/Roaming/Python/Python313/Scripts/edge-tts.exe");
    if (existsSync(p)) return p;
  }
  return "edge-tts";
})();

const projectRoot = resolve(import.meta.dirname, "..");
const outPath = resolve(projectRoot, "src/narration.mp3");
const tmpDir = resolve(projectRoot, ".narration-tmp");

// 旁白文本(按时序分段)
const SEGMENTS = [
  { startMs: 3000, endMs: 9000, text: "古人以木、火、土、金、水,概括天地万物的五种基本属性。" },
  { startMs: 9000, endMs: 17000, text: "五行相生,循环滋养。木生火,火生土,土生金,金生水,水生木,生生不息。" },
  { startMs: 17000, endMs: 25000, text: "五行相克,相互制衡。木克土,土克水,水克火,火克金,金克木,维持平衡。" },
  { startMs: 25000, endMs: 30000, text: "相生为助,相克为制,一滋一制,构成万物运行的底层规律。" },
];

const TOTAL_MS = 30000;

// 检测命令是否可用
function hasCommand(cmd) {
  const r = spawnSync("where", [cmd], { shell: true });
  return r.status === 0;
}

// 方案 A:edge-tts
async function tryEdgeTTS() {
  if (EDGE_TTS_CMD === "edge-tts" && !hasCommand("edge-tts")) {
    return { ok: false, reason: "edge-tts 命令未安装" };
  }
  console.log(`[gen-narration] 使用 Edge TTS (${EDGE_TTS_CMD}),开始生成 4 段...`);
  if (existsSync(tmpDir)) rmSync(tmpDir, { recursive: true, force: true });
  mkdirSync(tmpDir, { recursive: true });

  // 沉稳国风旁白 voice:
  //   zh-CN-YunxiNeural     男声,沉稳(推荐)
  //   zh-CN-YunjianNeural   男声运动解说
  //   zh-CN-XiaoxiaoNeural   女声,标准
  // 语速舒缓 rate=-15%(略慢)
  const VOICE = "zh-CN-YunxiNeural";
  const RATE = "-15%";

  const files = [];
  for (let i = 0; i < SEGMENTS.length; i++) {
    const seg = SEGMENTS[i];
    const out = resolve(tmpDir, `seg${i}.mp3`);
    console.log(`  [${i + 1}/4] ${seg.text.slice(0, 24)}...`);
    const args = [
      "-v", VOICE,
      `--rate=${RATE}`,
      "-t", seg.text,
      "--write-media", out,
    ];
    const r = spawnSync(EDGE_TTS_CMD, args, { encoding: "utf8" });
    if (r.status !== 0 || !existsSync(out)) {
      return { ok: false, reason: `edge-tts 生成第 ${i + 1} 段失败: ${r.stderr || r.stdout}` };
    }
    files.push(out);
  }
  return { ok: true, files };
}

// 方案 B:PowerShell SAPI
function trySAPI() {
  console.log("[gen-narration] 尝试 PowerShell SAPI...");
  // 先检测是否有中文语音
  const psCheck = `
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices = $synth.GetInstalledVoices() | Where-Object { $_.VoiceInfo.Culture.Name -like 'zh-*' }
if ($voices) {
  $voices | ForEach-Object { Write-Output $_.VoiceInfo.Culture.Name }
} else {
  Write-Output "NO_ZH_VOICE"
}
`;
  const check = spawnSync("powershell", ["-NoProfile", "-Command", psCheck], { encoding: "utf8" });
  const checkOut = (check.stdout || "").trim();
  if (checkOut.includes("NO_ZH_VOICE") || !checkOut) {
    return { ok: false, reason: "未安装中文语音包(可通过 Windows 设置 → 时间和语言 → 语音 → 添加语音 → 中文(中国大陆))" };
  }
  console.log(`[gen-narration] 检测到中文语音: ${checkOut}`);
  if (existsSync(tmpDir)) rmSync(tmpDir, { recursive: true, force: true });
  mkdirSync(tmpDir, { recursive: true });

  const files = [];
  for (let i = 0; i < SEGMENTS.length; i++) {
    const seg = SEGMENTS[i];
    const out = resolve(tmpDir, `seg${i}.wav`);
    console.log(`  [${i + 1}/4] ${seg.text.slice(0, 24)}...`);
    const ps = `
Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoiceByHints([System.Speech.Synthesis.VoiceGender]::Male, [System.Speech.Synthesis.VoiceAge]::Adult, 0, [System.Globalization.CultureInfo]::GetCultureInfo("zh-CN"))
$synth.Rate = -2
$synth.SetOutputToWaveFile("${out.replace(/\\/g, "\\")}")
$synth.Speak("${seg.text.replace(/"/g, "'")}")
$synth.Dispose()
`;
    const r = spawnSync("powershell", ["-NoProfile", "-Command", ps], { encoding: "utf8" });
    if (r.status !== 0 || !existsSync(out)) {
      return { ok: false, reason: `SAPI 生成第 ${i + 1} 段失败: ${r.stderr || r.stdout}` };
    }
    files.push(out);
  }
  return { ok: true, files };
}

// 主流程
async function main() {
  // 优先 edge-tts
  let result = await tryEdgeTTS();
  if (!result.ok) {
    console.warn(`[gen-narration] Edge TTS 不可用: ${result.reason}`);
    console.warn("[gen-narration] 回退到 PowerShell SAPI...");
    result = trySAPI();
  }
  if (!result.ok) {
    console.error("\n[gen-narration] 所有 TTS 方案均失败。");
    console.error("[gen-narration] 请选择以下任一方案:");
    console.error("  方案 A(推荐): pip install edge-tts  (联网,音质最好)");
    console.error("  方案 B: Windows 设置 → 时间和语言 → 语音 → 添加中文(中国大陆)语音包");
    console.error("\n[gen-narration] 当前无法生成 narration.mp3,字幕组件可以照常工作(只是无音频)。");
    process.exit(1);
  }

  const files = result.files;
  console.log("[gen-narration] 4 段音频已生成,开始拼接 + 按时序定位...");

  // 用 ffmpeg 拼接(每段按时间戳放置,前面静音填充)
  if (!hasCommand("ffmpeg")) {
    console.error("[gen-narration] 缺少 ffmpeg,无法按时序拼接。");
    console.error("[gen-narration] 请安装 ffmpeg: https://ffmpeg.org/download.html");
    console.error("[gen-narration] 已生成的分段文件保留在: " + tmpDir);
    process.exit(1);
  }

  // 生成 ffmpeg concat 滤镜命令:adelay 给每段加延迟,amix 叠加
  // 输入 4 个文件 → adelay 给每段独立延迟 → amix=inputs=4 合成
  const inputs = files.map((f) => `-i "${f}"`).join(" ");
  const delays = SEGMENTS.map((_, i) => `[${i}:a]adelay=${SEGMENTS[i].startMs}|${SEGMENTS[i].startMs}[d${i}]`).join(";");
  const mixInputs = SEGMENTS.map((_, i) => `[d${i}]`).join("");
  const filter = `${delays};${mixInputs}amix=inputs=${SEGMENTS.length}:duration=longest:normalize=0[a]`;

  const ffmpegArgs = `-y ${inputs} -filter_complex "${filter}" -map "[a]" -ac 2 -ar 44100 -b:a 128k "${outPath}"`;
  console.log("[gen-narration] 调用 ffmpeg 拼接...");
  const r = spawnSync("ffmpeg", ffmpegArgs.split(" ").filter(Boolean), { shell: true, encoding: "utf8" });
  if (r.status !== 0 || !existsSync(outPath)) {
    console.error(`[gen-narration] ffmpeg 拼接失败: ${r.stderr || r.stdout}`);
    process.exit(1);
  }
  console.log(`[gen-narration] 旁白音频已生成: ${outPath}`);
  console.log("[gen-narration] 时序:");
  SEGMENTS.forEach((s, i) => {
    console.log(`  段 ${i + 1}: ${s.startMs / 1000}s - ${s.endMs / 1000}s  ${s.text}`);
  });
  // 清理临时
  rmSync(tmpDir, { recursive: true, force: true });
}

main().catch((e) => {
  console.error("[gen-narration] 错误:", e);
  process.exit(1);
});
