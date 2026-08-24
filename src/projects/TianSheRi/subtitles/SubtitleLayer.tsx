import React from "react";
import {interpolate, useCurrentFrame, useVideoConfig} from "remotion";
import {Subtitle} from "../../../components/text/Subtitle";
import {getLayout} from "../../../theme/layouts";
import {LAYOUT} from "../config";
import {SUBTITLES} from "../data";
export const SubtitleLayer: React.FC = () => {
  const frame = useCurrentFrame(); const {width, height} = useVideoConfig(); const L = getLayout(LAYOUT, width, height);
  const cue = SUBTITLES.find(([s, e]) => frame >= s && frame <= e);
  const opacity = cue ? interpolate(frame, [cue[0], cue[0] + 12, cue[1] - 12, cue[1]], [0, 1, 1, 0], {extrapolateLeft: "clamp", extrapolateRight: "clamp"}) : 0;
  return <Subtitle text={cue?.[2]} opacity={opacity} fontSize={L.bodySize * 0.7} top={L.subtitleTop} maxWidthRatio={0.88} />;
};
