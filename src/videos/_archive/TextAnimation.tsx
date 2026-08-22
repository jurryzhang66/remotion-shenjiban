import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from "remotion";
import { z } from "zod";
import { zColor } from "@remotion/zod-types";

// Schema:在 Studio 右侧面板可即时修改这些参数
export const textAnimationSchema = z.object({
  titleText: z.string(),
  subtitleText: z.string(),
  bgColor: zColor(),
  titleColor: zColor(),
  subtitleColor: zColor(),
  accentColor: zColor(),
});

export const TextAnimation: React.FC<z.infer<typeof textAnimationSchema>> = ({
  titleText,
  subtitleText,
  bgColor,
  titleColor,
  subtitleColor,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // 第 1 阶段:背景圆环缩放进入(0-30 帧)
  const ringScale = spring({
    frame: frame,
    fps,
    config: { damping: 200, stiffness: 100 },
  });

  // 第 2 阶段:主标题淡入 + 上移(15-45 帧)
  const titleProgress = spring({
    frame: frame - 15,
    fps,
    config: { damping: 12, stiffness: 80 },
  });
  const titleY = interpolate(titleProgress, [0, 1], [40, 0]);
  const titleOpacity = interpolate(frame, [15, 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 第 3 阶段:装饰横线宽度展开(45-60 帧)
  const lineWidth = interpolate(frame, [45, 60], [0, 300], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // 第 4 阶段:副标题滑入(60-90 帧)
  const subtitleProgress = spring({
    frame: frame - 60,
    fps,
    config: { damping: 15, stiffness: 90 },
  });
  const subtitleX = interpolate(subtitleProgress, [0, 1], [-60, 0]);
  const subtitleOpacity = interpolate(frame, [60, 80], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 第 5 阶段:整体淡出(最后 20 帧)
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 20, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgColor,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
        opacity: fadeOut,
      }}
    >
      {/* 装饰圆环 */}
      <div
        style={{
          position: "absolute",
          width: 800,
          height: 800,
          borderRadius: "50%",
          border: `2px solid ${accentColor}33`,
          transform: `scale(${ringScale})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          border: `1px solid ${accentColor}22`,
          transform: `scale(${ringScale})`,
        }}
      />

      {/* 主标题 */}
      <h1
        style={{
          color: titleColor,
          fontSize: 120,
          fontWeight: 800,
          margin: 0,
          letterSpacing: -2,
          transform: `translateY(${titleY}px)`,
          opacity: titleOpacity,
          textAlign: "center",
        }}
      >
        {titleText}
      </h1>

      {/* 装饰横线 */}
      <div
        style={{
          width: lineWidth,
          height: 4,
          backgroundColor: accentColor,
          margin: "30px 0",
          borderRadius: 2,
        }}
      />

      {/* 副标题 */}
      <p
        style={{
          color: subtitleColor,
          fontSize: 48,
          fontWeight: 400,
          margin: 0,
          letterSpacing: 1,
          transform: `translateX(${subtitleX}px)`,
          opacity: subtitleOpacity,
        }}
      >
        {subtitleText}
      </p>
    </AbsoluteFill>
  );
};
