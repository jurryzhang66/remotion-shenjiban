/**
 * @module components/text/MatrixRain
 * @description 矩阵雨：字符列匀速下落 + 颜色随深度渐隐 + 投影光，适配任意画布尺寸。
 * @preview Showcase（展位 MatrixRain）
 * @props 见 MatrixRain.types.ts
 * @deps remotion（random/useCurrentFrame/useVideoConfig）
 * @source 外部模板收编（RVE matrix-rain.tsx）
 */
import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import type { MatrixRainProps } from "./MatrixRain.types";

export const MatrixRain: React.FC<MatrixRainProps> = ({
  characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*",
  fontSize = 25,
  color = "rgba(255, 255, 255, 1)",
  glowColor = "rgba(59, 130, 246, 0.9)",
  backgroundColor = "linear-gradient(45deg, #0a1933, #1e40af)",
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const columnGap = fontSize + 4;
  const columns = Math.floor(width / columnGap);
  const drops = Array.from({ length: columns }).map((_, i) => ({
    x: i * columnGap,
    y: random(i) * height,
    speed: random(i) * 5 + 5,
  }));

  return (
    <div
      style={{
        width,
        height,
        background: backgroundColor,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {drops.map((drop, i) => {
        const y = (drop.y + frame * drop.speed) % height;
        const depth = (y / height) * 0.6;
        // 从基础色上按深度降低透明度
        const alpha = Math.max(0, 1 - depth);
        const baseColor = color.match(/rgba?\(([^)]+)\)/);
        let displayColor = color;
        if (baseColor) {
          const parts = baseColor[1].split(",").map((p) => p.trim());
          const r = parts[0];
          const g = parts[1];
          const b = parts[2].split(" ")[0];
          displayColor = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: drop.x,
              top: y,
              color: displayColor,
              fontSize: `${fontSize}px`,
              fontFamily: "monospace",
              fontWeight: "bold",
              textShadow: `0 0 8px ${glowColor}`,
            }}
          >
            {characters[Math.floor((frame + i) / 5) % characters.length]}
          </div>
        );
      })}
    </div>
  );
};
