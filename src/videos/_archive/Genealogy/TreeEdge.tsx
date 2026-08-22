import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

// 族谱连接线：从父节点底部到子节点顶部，生长动画
export const TreeEdge: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  appearFrame: number;
  isKey?: boolean;
}> = ({ x1, y1, x2, y2, appearFrame, isKey }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({
    frame: frame - appearFrame,
    fps,
    config: { damping: 200, stiffness: 100 },
    durationInFrames: 15,
  });
  const len = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2) + 50;
  return (
    <svg
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={isKey ? "#c9a961" : "#8b2500"}
        strokeWidth={isKey ? 3 : 1.8}
        strokeDasharray={len}
        strokeDashoffset={len * (1 - progress)}
      />
    </svg>
  );
};
