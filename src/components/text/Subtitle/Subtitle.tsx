/**
 * @module components/text/Subtitle
 * @description 通用字幕条：半透明白底、顶部居中、随字幕段淡入淡出。
 *              所有视频统一用它，禁止各自实现。
 * @preview Showcase（展位1）
 * @props 见 Subtitle.types.ts
 * @deps theme/colors, theme/typography
 */
import React from "react";
import { FONT_FAMILY } from "../../../theme/typography";
import { TEXT_DARK } from "../../../theme/colors";
import type { SubtitleProps } from "./Subtitle.types";

export const Subtitle: React.FC<SubtitleProps> = ({
  text,
  opacity = 1,
  fontSize = 34,
  top = 90,
  maxWidthRatio = 0.88,
  letterSpacing = 2,
}) => {
  if (!text) return null;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        textAlign: "center",
        opacity,
        pointerEvents: "none",
        fontFamily: FONT_FAMILY,
        zIndex: 50,
      }}
    >
      <div
        style={{
          display: "inline-block",
          fontSize,
          fontWeight: 500,
          color: TEXT_DARK,
          letterSpacing,
          padding: "10px 28px",
          background: "rgba(255,255,255,0.82)",
          borderTop: "1px solid rgba(0,0,0,0.08)",
          borderBottom: "1px solid rgba(0,0,0,0.08)",
          maxWidth: `${maxWidthRatio * 100}%`,
          lineHeight: 1.5,
        }}
      >
        {text}
      </div>
    </div>
  );
};
