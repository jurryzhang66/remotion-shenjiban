/**
 * @module lib/srt
 * @description SRT 字幕生成工具（积木零件层）。
 *              任何视频的字幕段数据（{start,end,text}，秒）都可转成 SRT 文件内容（给剪映/Premiere 等剪辑软件）。
 *              布尔开关：各视频 config.ts 的 `EXPORT_SRT` 控制是否导出；`scripts/export-srt.mjs` 批量生成。
 * @deps 无
 */

/** 秒 → SRT 时间格式 HH:MM:SS,mmm */
export const srtTime = (s: number): string => {
  const ms = Math.round(s * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  const mm = ms % 1000;
  const pad = (n: number, len = 2) => String(n).padStart(len, "0");
  return `${pad(h)}:${pad(m)}:${pad(sec)},${pad(mm, 3)}`;
};

/** 字幕段数组（秒）→ SRT 文件内容（序号 / 时间 / 文本，段间空行） */
export const segmentsToSrt = (
  segments: { start: number; end: number; text: string }[],
): string =>
  segments
    .map(
      (seg, i) =>
        `${i + 1}\n${srtTime(seg.start)} --> ${srtTime(seg.end)}\n${seg.text}\n`,
    )
    .join("\n");
