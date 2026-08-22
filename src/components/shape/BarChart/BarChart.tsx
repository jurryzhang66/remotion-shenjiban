/**
 * @module components/shape/BarChart
 * @description 柱状图：柱子自底向上生长 + 数值标签 + 阴影，每根柱子按顺序错峰弹出。
 * @preview Showcase（展位 BarChart）
 * @props 见 BarChart.types.ts
 * @deps theme/colors（CHART_COLORS）, theme/typography（FONT_FAMILY）
 * @source 外部模板收编（RVE chart-animation.tsx）：y 轴改为自动适配最大值；id 用 useId 防同屏冲突。
 */
import React, { useId } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CHART_COLORS } from "../../../theme/colors";
import { FONT_FAMILY } from "../../../theme/typography";
import type { BarChartProps } from "./BarChart.types";

export const BarChart: React.FC<BarChartProps> = ({
  data,
  title,
  subtitle,
  barColors = CHART_COLORS,
  width = 900,
  height = 500,
  backgroundColor = "transparent",
  borderRadius = 16,
  growDuration = 15,
  stagger = 3,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const shadowId = `barShadow-${uid}`;

  const padding = 60;

  // y 轴自动适配：取数据最大值，向上取整到最近的 10
  const rawMax = Math.max(...data.map((d) => d.value), 10);
  const yMax = Math.ceil(rawMax / 10) * 10;

  const xScale = (x: number) =>
    (x / (data.length - 1)) * (width - padding * 2) + padding;
  const yScale = (y: number) =>
    height - padding - (y / yMax) * (height - padding * 2);

  const barWidth = ((width - padding * 2) / data.length) * 0.7;

  return (
    <div
      style={{
        position: "relative",
        width: `${width}px`,
        height: `${height}px`,
        backgroundColor,
        borderRadius,
        boxShadow: "0 10px 30px rgba(0, 0, 0, 0.3)",
        overflow: "hidden",
        padding: 20,
        fontFamily: FONT_FAMILY,
      }}
    >
      <svg width={width} height={height}>
        {/* X-axis line */}
        <line
          x1={padding}
          y1={height - padding}
          x2={width - padding}
          y2={height - padding}
          stroke="rgba(255, 255, 255, 0.2)"
          strokeWidth="2"
        />

        {/* X-axis labels */}
        {data.map((point, i) => (
          <text
            key={`x-label-${i}`}
            x={xScale(i)}
            y={height - padding + 25}
            textAnchor="middle"
            fill="rgba(255, 255, 255, 0.8)"
            fontSize="14"
            fontWeight="500"
          >
            {point.label}
          </text>
        ))}

        {/* Bars with grow animation */}
        {data.map((point, i) => {
          const barHeight = (point.value / yMax) * (height - padding * 2);
          const barProgress = interpolate(
            frame,
            [i * stagger, growDuration + i * stagger],
            [0, 1],
            { extrapolateRight: "clamp", extrapolateLeft: "clamp" }
          );
          const currentHeight = barHeight * barProgress;
          const currentY = height - padding - currentHeight;

          return (
            <g key={`bar-${i}`}>
              <rect
                x={xScale(i) - barWidth / 2}
                y={currentY}
                width={barWidth}
                height={currentHeight}
                fill={barColors[i % barColors.length]}
                rx="6"
                ry="6"
                filter={`url(#${shadowId})`}
              />
              <text
                x={xScale(i)}
                y={currentY - 10}
                textAnchor="middle"
                fill="white"
                fontSize="14"
                fontWeight="bold"
                opacity={barProgress > 0.9 ? 1 : 0}
              >
                {point.value}
              </text>
            </g>
          );
        })}

        <defs>
          <filter id={shadowId} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodOpacity="0.3" />
          </filter>
        </defs>
      </svg>

      {/* Chart title */}
      {title ? (
        <div
          style={{
            position: "absolute",
            top: "25px",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: "28px",
            fontWeight: "bold",
            color: "white",
            textShadow: "0 2px 4px rgba(0,0,0,0.3)",
            letterSpacing: "-0.5px",
          }}
        >
          {title}
        </div>
      ) : null}

      {/* Chart subtitle */}
      {subtitle ? (
        <div
          style={{
            position: "absolute",
            top: "60px",
            left: "50%",
            transform: "translateX(-50%)",
            fontSize: "16px",
            color: "rgba(255, 255, 255, 0.7)",
            textShadow: "0 1px 2px rgba(0,0,0,0.2)",
          }}
        >
          {subtitle}
        </div>
      ) : null}
    </div>
  );
};
