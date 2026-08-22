import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

// 底部字幕：文言文，楷体，淡入淡出
export const Subtitle: React.FC<{
  text: string;
  startFrame: number;
  endFrame: number;
}> = ({ text, startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 15, endFrame - 15, endFrame],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const y = interpolate(
    frame,
    [startFrame, startFrame + 15],
    [20, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  return (
    <div
      style={{
        position: "absolute",
        bottom: 60,
        left: 0,
        right: 0,
        textAlign: "center",
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      <div
        style={{
          display: "inline-block",
          padding: "10px 36px",
          background: "rgba(44,24,16,0.82)",
          borderRadius: 8,
          fontFamily: '"KaiTi","楷体","SimSun","宋体",serif',
          fontSize: 30,
          color: "#faebd7",
          letterSpacing: 6,
          textIndent: 6,
          boxShadow: "0 4px 14px rgba(0,0,0,0.3)",
        }}
      >
        {text}
      </div>
    </div>
  );
};
