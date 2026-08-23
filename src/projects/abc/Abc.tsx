/**
 * @module projects/abc/Abc
 * @description 测试用最小组件：显示帧数 + "abc 测试"。
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

export const Abc: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#fff",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div style={{ fontSize: 120, color: "#000", fontFamily: "sans-serif" }}>
        abc 测试 · frame {frame}
      </div>
    </AbsoluteFill>
  );
};

export const abcDurationInFrames = 150;
