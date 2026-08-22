/**
 * @module components/shape/AreaChart
 * @description 面积图：折线 + 渐变面积 + 网格轴 + 数据点，左→右展开 + 数据点逐个弹出。
 * @preview Showcase（展位 AreaChart）
 * @props 见 AreaChart.types.ts
 * @deps theme/colors（CHART_COLORS）, theme/typography（FONT_FAMILY）
 * @source 外部模板收编（RVE area-chart.tsx）：y 轴改为自动适配最大值；id 用 useId 防同屏冲突。
 */
import React, { useId } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CHART_COLORS } from "../../../theme/colors";
import { FONT_FAMILY } from "../../../theme/typography";
import type { AreaChartProps } from "./AreaChart.types";

export const AreaChart: React.FC<AreaChartProps> = ({
  data,
  title,
  lineColor = CHART_COLORS[0],
  areaColor = lineColor,
  width = 900,
  height = 500,
  revealDuration = 60,
  pointsDuration,
  backgroundColor = "transparent",
  borderRadius = 16,
}) => {
  const frame = useCurrentFrame();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const gradientId = `areaGradient-${uid}`;
  const clipId = `revealClip-${uid}`;

  const padding = 70;

  // y 轴自动适配：取数据最大值，向上取整到最近的 10
  const rawMax = Math.max(...data.map((d) => d.value), 10);
  const yMax = Math.ceil(rawMax / 10) * 10;
  const gridSteps = [0, 0.25, 0.5, 0.75, 1].map((r) => yMax * r);

  const xScale = (x: number) =>
    (x / (data.length - 1)) * (width - padding * 2) + padding;
  const yScale = (y: number) =>
    height - padding - (y / yMax) * (height - padding * 2);

  // 折线/面积路径
  const linePath = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${xScale(i)} ${yScale(d.value)}`)
    .join(" ");
  const areaPath =
    linePath +
    ` L ${xScale(data.length - 1)} ${height - padding}` +
    ` L ${xScale(0)} ${height - padding} Z`;

  // 左→右展开
  const clipWidth = interpolate(
    frame,
    [0, revealDuration],
    [0, width - padding * 2],
    { extrapolateRight: "clamp" }
  );

  const pointDuration = pointsDuration ?? data.length * 6;

  return (
    <div
      style={{
        position: "relative",
        width: `${width}px`,
        height: `${height}px`,
        backgroundColor,
        borderRadius,
        overflow: "hidden",
        padding: 20,
        fontFamily: FONT_FAMILY,
      }}
    >
      <svg width={width} height={height}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={areaColor} stopOpacity="0.6" />
            <stop offset="100%" stopColor={areaColor} stopOpacity="0" />
          </linearGradient>
          <clipPath id={clipId}>
            <rect x={padding} y={0} width={clipWidth} height={height} />
          </clipPath>
        </defs>

        {/* 网格线 + y 轴刻度 */}
        {gridSteps.map((val) => (
          <g key={`grid-${val}`}>
            <line
              x1={padding}
              y1={yScale(val)}
              x2={width - padding}
              y2={yScale(val)}
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
            />
            <text
              x={padding - 15}
              y={yScale(val) + 5}
              textAnchor="end"
              fill="rgba(255,255,255,0.6)"
              fontSize="12"
            >
              {Math.round(val)}
            </text>
          </g>
        ))}

        {/* 坐标轴 */}
        <line
          x1={padding}
          y1={height - padding}
          x2={width - padding}
          y2={height - padding}
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="2"
        />
        <line
          x1={padding}
          y1={padding}
          x2={padding}
          y2={height - padding}
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="2"
        />

        {/* x 轴标签 */}
        {data.map((point, i) => (
          <text
            key={`x-label-${i}`}
            x={xScale(i)}
            y={height - padding + 25}
            textAnchor="middle"
            fill="rgba(255,255,255,0.8)"
            fontSize="13"
            fontWeight="500"
          >
            {point.label}
          </text>
        ))}

        {/* 面积 + 折线（裁切展开） */}
        <path d={areaPath} fill={`url(#${gradientId})`} clipPath={`url(#${clipId})`} />
        <path
          d={linePath}
          fill="none"
          stroke={lineColor}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          clipPath={`url(#${clipId})`}
        />

        {/* 数据点逐个弹出 */}
        {data.map((point, i) => {
          const pointProgress = interpolate(
            frame,
            [5 + (i * pointDuration) / data.length, 10 + (i * pointDuration) / data.length],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );
          return (
            <circle
              key={`point-${i}`}
              cx={xScale(i)}
              cy={yScale(point.value)}
              r={4 * pointProgress}
              fill="white"
              stroke={lineColor}
              strokeWidth="2"
              opacity={pointProgress}
            />
          );
        })}
      </svg>

      {/* 图表标题 */}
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
    </div>
  );
};
