/**
 * @module projects/YiXueTutorial/twelve-branches/subtitles/SubtitleLayer
 * @description 十二地支视频的字幕独立层。
 *              职责：当前 frame → 查找当前字幕 → 显示文字（含淡入淡出）。
 *              字幕数据、查找逻辑、样式全部内聚在本层，与动画积木零耦合。
 *              挂载与否由项目架构统一决定：{renderConfig.includeSubtitles && <SubtitleLayer />}。
 * @deps remotion, ../../../../theme, ../../../../components, ../config, ../data
 */
import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { getLayout } from "../../../../theme/layouts";
import { Subtitle } from "../../../../components/text/Subtitle";
import { LAYOUT } from "../config";
import { SUBTITLES } from "../data";

export const SubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const L = getLayout(LAYOUT, width, height);

  const activeSub = SUBTITLES.find((s) => frame >= s.start && frame < s.end);
  const opacity = activeSub
    ? interpolate(
        frame,
        [activeSub.start, activeSub.start + 6, activeSub.end - 6, activeSub.end],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 0;

  return (
    <Subtitle
      text={activeSub ? activeSub.text : null}
      opacity={opacity}
      fontSize={L.subtitleFontSize}
      top={L.subtitleTop}
      letterSpacing={L.subtitleLetterSpacing}
      maxWidthRatio={0.85}
    />
  );
};
