/**
 * @module projects/YiXueTutorial/twelve-branches/audio/AudioLayer
 * @description 十二地支视频的音频独立层（旁白 十二地支.mp3）。
 *              挂载与否由项目架构统一决定：{renderConfig.includeAudio && <AudioLayer />}。
 * @deps remotion
 */
import React from "react";
import { Audio, staticFile } from "remotion";

export const AudioLayer: React.FC = () => {
  return <Audio src={staticFile("十二地支.mp3")} />;
};
