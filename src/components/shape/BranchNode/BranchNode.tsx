/**
 * @module components/shape/BranchNode
 * @description 十二地支环形节点（SVG）：五行色圆 + 发光环 + 生肖头像/汉字。
 *              variant="plain"：汉字居中（十二地支视频用）；
 *              variant="avatar"：生肖头像 + 汉字偏下（天乙贵人视频用）。
 * @preview Showcase（展位2/3）
 * @props 见 BranchNode.types.ts
 * @deps theme/colors, theme/typography, data/branches
 */
import React from "react";
import { staticFile } from "remotion";
import { AVATAR_FILES, AVATAR_DIR } from "../../../data/branches";
import { WUXING_COLORS, GOLD, wuxingTextColor } from "../../../theme/colors";
import { FONT_FAMILY } from "../../../theme/typography";
import type { BranchNodeProps } from "./BranchNode.types";

export const BranchNode: React.FC<BranchNodeProps> = ({
  branch,
  x,
  y,
  opacity,
  scale,
  glow,
  nodeRadius,
  variant = "plain",
  avatarSize = 44,
  clipId,
  glowColor,
}) => {
  const color = WUXING_COLORS[branch.wuxing];
  const gColor = glowColor ?? color;
  const isAvatar = variant === "avatar";
  const file = AVATAR_FILES[branch.zodiac];

  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      opacity={opacity}
      fontFamily={FONT_FAMILY}
    >
      {/* 发光环 */}
      <circle
        r={nodeRadius + 4 + glow * (isAvatar ? 10 : 6)}
        fill="none"
        stroke={gColor}
        strokeWidth={isAvatar ? 3 + glow * 4 : 2 + glow * 3}
        opacity={isAvatar ? 0.25 + glow * 0.5 : 0.25 + glow * 0.35}
      />
      {/* 外圈淡色环 */}
      <circle
        r={nodeRadius + (isAvatar ? 6 : 8)}
        fill="none"
        stroke={color}
        strokeWidth={1}
        opacity={isAvatar ? 0.35 : 0.3}
      />
      {/* 五行色主圆 */}
      <circle r={nodeRadius} fill={color} opacity={0.92} />
      {/* 白色描边（金=白圆时改用深描边，保证在米白背景上可见） */}
      <circle
        r={nodeRadius}
        fill="none"
        stroke={branch.wuxing === "金" ? "rgba(0,0,0,0.28)" : "#FFFFFF"}
        strokeWidth={2}
      />

      {/* 头像（圆形裁剪）或汉字 */}
      {isAvatar ? (
        <g clipPath={`url(#${clipId})`}>
          {file ? (
            <image
              href={staticFile(`${AVATAR_DIR}/${file}`)}
              x={-avatarSize / 2}
              y={-avatarSize / 2}
              width={avatarSize}
              height={avatarSize}
              preserveAspectRatio="xMidYMid slice"
            />
          ) : (
            <g>
              <circle r={avatarSize / 2} fill={color} />
              <text
                y={avatarSize * 0.06}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={avatarSize * 0.5}
                fontWeight={700}
                fill={wuxingTextColor(branch.wuxing)}
              >
                {branch.name}
              </text>
            </g>
          )}
        </g>
      ) : null}

      {/* 汉字（avatar 偏下压在圆内下缘；plain 居中） */}
      <text
        y={isAvatar ? nodeRadius * 0.55 : 0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={isAvatar ? nodeRadius * 0.75 : nodeRadius * 1.2}
        fontWeight={700}
        fill={wuxingTextColor(branch.wuxing)}
        stroke={isAvatar ? "rgba(0,0,0,0.35)" : "none"}
        strokeWidth={isAvatar ? 2 : 0}
        paintOrder={isAvatar ? "stroke" : undefined}
      >
        {branch.name}
      </text>
    </g>
  );
};
