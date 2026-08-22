import React from "react";
import { spring, useCurrentFrame, useVideoConfig } from "remotion";

// 族谱节点：从父节点底部"垂"下来
export type NodeData = {
  id: string;
  name: string;
  gen: number; // 世数
  note?: string;
  isKey?: boolean; // 关键名流：放大+金边
  sub?: string; // 字号/副标题
};

export const TreeNode: React.FC<{
  node: NodeData;
  x: number; // 屏幕坐标 px
  y: number;
  parentX?: number; // 父节点 x（用于连接线）
  parentY?: number; // 父节点 y
  appearFrame: number; // 在哪一帧出现
}> = ({ node, x, y, parentX, parentY, appearFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 出现动画：spring 缩放 + 淡入
  const appearProgress = spring({
    frame: frame - appearFrame,
    fps,
    config: { damping: 12, stiffness: 80 },
  });
  const scale = 0.3 + appearProgress * 0.7;
  const opacity = Math.min(1, Math.max(0, appearProgress));

  // 节点尺寸
  const isKey = node.isKey;
  const w = isKey ? 180 : 110;
  const h = isKey ? 70 : 40;

  // 连接线：从父节点底部到本节点顶部
  const showLine = parentX !== undefined && parentY !== undefined;
  const lineProgress = spring({
    frame: frame - appearFrame - 3,
    fps,
    config: { damping: 200, stiffness: 100 },
  });

  return (
    <>
      {showLine && parentX !== undefined && parentY !== undefined && (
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
            x1={parentX}
            y1={parentY}
            x2={x}
            y2={y}
            stroke={isKey ? "#c9a961" : "#8b2500"}
            strokeWidth={isKey ? 3 : 1.8}
            strokeDasharray={600}
            strokeDashoffset={600 * (1 - lineProgress)}
          />
        </svg>
      )}
      <div
        style={{
          position: "absolute",
          left: x - w / 2,
          top: y - h / 2,
          width: w,
          height: h,
          opacity,
          transform: `scale(${scale})`,
          transformOrigin: "center center",
          background: isKey
            ? "linear-gradient(135deg,#fff8dc,#faebd7)"
            : "rgba(255,250,235,0.92)",
          border: `${isKey ? 3 : 2}px solid ${isKey ? "#c9a961" : "#8b2500"}`,
          borderRadius: 8,
          boxShadow: isKey
            ? "0 4px 12px rgba(201,169,97,0.4)"
            : "0 2px 6px rgba(139,37,0,0.2)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: '"KaiTi","楷体","SimSun","宋体",serif',
        }}
      >
        <div
          style={{
            fontSize: isKey ? 26 : 18,
            fontWeight: 900,
            color: isKey ? "#8b0000" : "#5c3317",
            letterSpacing: 2,
            lineHeight: 1.1,
          }}
        >
          {node.name}
        </div>
        {isKey && node.sub && (
          <div
            style={{
              fontSize: 12,
              color: "#8b2500",
              marginTop: 2,
              letterSpacing: 1,
            }}
          >
            {node.sub}
          </div>
        )}
      </div>
    </>
  );
};
