/**
 * @module components/shape/DonutChart
 * @description 环形图：分段圆环逐个展开 + 中心数字滚动 + 底部图例渐显。
 * @preview Showcase（展位 DonutChart）
 * @props 见 DonutChart.types.ts
 * @deps theme/colors（CHART_COLORS）, theme/typography（FONT_FAMILY）
 * @source 外部模板收编（RVE donut-chart.tsx）：中心数字由硬编码 78 改为可配 centerValue（默认第一段值）。
 */
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CHART_COLORS } from "../../../theme/colors";
import { FONT_FAMILY } from "../../../theme/typography";
import type { DonutChartProps } from "./DonutChart.types";

export const DonutChart: React.FC<DonutChartProps> = ({
  segments,
  title,
  centerValue,
  centerLabel,
  width = 600,
  height = 520,
  radius = 120,
  strokeWidth = 20,
  backgroundColor = "transparent",
  borderRadius = 16,
  stagger = 12,
  growDuration = 20,
}) => {
  const frame = useCurrentFrame();

  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const cx = width / 2;
  const svgHeight = height - 100; // 底部留图例区
  const cy = svgHeight / 2;
  const circumference = 2 * Math.PI * radius;

  const finalCenter = centerValue ?? segments[0]?.value ?? 0;
  const centerText = Math.round(
    interpolate(frame, [10, 50], [0, finalCenter], {
      extrapolateRight: "clamp",
      extrapolateLeft: "clamp",
    })
  );

  let cumulativeOffset = 0;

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
      {title ? (
        <div
          style={{
            position: "absolute",
            top: "20px",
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

      <svg width={width} height={svgHeight} style={{ marginTop: title ? "10px" : 0 }}>
        {/* Background ring */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.05)"
          strokeWidth={strokeWidth}
        />

        {/* Donut segments */}
        {segments.map((segment, i) => {
          const segmentLength = (segment.value / total) * circumference;
          const currentOffset = cumulativeOffset;
          cumulativeOffset += segmentLength;

          const segmentProgress = interpolate(
            frame,
            [i * stagger, growDuration + i * stagger],
            [0, 1],
            { extrapolateRight: "clamp", extrapolateLeft: "clamp" }
          );
          const animatedLength = segmentLength * segmentProgress;

          return (
            <circle
              key={`seg-${i}`}
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={segment.color ?? CHART_COLORS[i % CHART_COLORS.length]}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={`${animatedLength} ${circumference - animatedLength}`}
              strokeDashoffset={-currentOffset}
              transform={`rotate(-90 ${cx} ${cy})`}
            />
          );
        })}

        {/* Center number */}
        <text
          x={cx}
          y={cy - 5}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="white"
          fontSize="48"
          fontWeight="bold"
        >
          {centerText}%
        </text>

        {/* Center label */}
        {centerLabel ? (
          <text
            x={cx}
            y={cy + 30}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="rgba(255,255,255,0.6)"
            fontSize="16"
          >
            {centerLabel}
          </text>
        ) : null}
      </svg>

      {/* Legend */}
      <div
        style={{
          position: "absolute",
          bottom: "25px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: "20px",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {segments.map((segment, i) => {
          const legendOpacity = interpolate(
            frame,
            [5 + i * stagger, 15 + i * stagger],
            [0, 1],
            { extrapolateRight: "clamp", extrapolateLeft: "clamp" }
          );
          return (
            <div
              key={`legend-${i}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                opacity: legendOpacity,
              }}
            >
              <div
                style={{
                  width: "10px",
                  height: "10px",
                  borderRadius: "50%",
                  backgroundColor: segment.color ?? CHART_COLORS[i % CHART_COLORS.length],
                }}
              />
              <span style={{ color: "rgba(255,255,255,0.8)", fontSize: "13px" }}>
                {segment.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
