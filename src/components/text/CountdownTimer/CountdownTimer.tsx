/**
 * @module components/text/CountdownTimer
 * @description 倒计时：数字逐个 spring 弹出 + 淡入淡出，最后一个标签可配 GO 渐变。
 *              自动按总帧数分配：总时长 = numbers.length × secondsPerNumber。
 * @preview Showcase（展位 CountdownTimer）
 * @props 见 CountdownTimer.types.ts
 * @deps remotion（spring/interpolate/useCurrentFrame/useVideoConfig）
 * @source 外部模板收编（RVE countdown-timer.tsx）
 */
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../../../theme/typography";
import type { CountdownTimerProps } from "./CountdownTimer.types";

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  numbers = ["5", "4", "3", "2", "1", "GO"],
  secondsPerNumber = 0.8,
  fontSize = 160,
  goGradient = true,
  goGradientColors = ["#3b82f6", "#7209b7"],
  color = "#ffffff",
  backgroundColor = "#111827",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const framesPerNumber = Math.floor(fps * secondsPerNumber);
  const totalNumbers = numbers.length;
  const currentIndex = Math.min(
    Math.floor(frame / framesPerNumber),
    totalNumbers - 1
  );
  const frameInSegment = frame - currentIndex * framesPerNumber;

  const currentLabel = numbers[currentIndex];

  const scale = spring({
    frame: frameInSegment,
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.5 },
  });

  const opacity = interpolate(
    frameInSegment,
    [0, 5, framesPerNumber - 8, framesPerNumber],
    [0, 1, 1, 0],
    { extrapolateRight: "clamp" }
  );

  const isGo = currentIndex === totalNumbers - 1;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          opacity: isGo ? 1 : opacity,
          fontSize: isGo ? `${fontSize * 0.8}px` : `${fontSize}px`,
          fontWeight: "bold",
          fontFamily: FONT_FAMILY,
          color,
          background: isGo && goGradient
            ? `linear-gradient(135deg, ${goGradientColors[0]}, ${goGradientColors[1]})`
            : "none",
          WebkitBackgroundClip: isGo && goGradient ? "text" : undefined,
          WebkitTextFillColor: isGo && goGradient ? "transparent" : undefined,
          textAlign: "center",
          lineHeight: 1,
        }}
      >
        {currentLabel}
      </div>
    </div>
  );
};
