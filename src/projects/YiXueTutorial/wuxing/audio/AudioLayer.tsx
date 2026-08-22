/**
 * @module projects/YiXueTutorial/wuxing/audio/AudioLayer
 * @description 五行视频的音频独立层（旁白 wuxin.mp3）。
 *              挂载与否由项目架构统一决定：{renderConfig.includeAudio && <AudioLayer />}。
 * @deps remotion
 */
import React from "react";
import { Audio, staticFile } from "remotion";

export const AudioLayer: React.FC = () => {
  return <Audio src={staticFile("wuxin.mp3")} />;
};
