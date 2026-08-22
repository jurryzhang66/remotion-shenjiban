/**
 * @module components/shape/NotificationPop
 * @description 通知弹窗：卡片列表逐个 spring 从右滑入 + 渐显，支持角标、彩色圆点、右侧对齐。
 * @preview Showcase（展位 NotificationPop）
 * @props 见 NotificationPop.types.ts
 * @deps remotion（interpolate/spring/useCurrentFrame/useVideoConfig）、theme/colors（CHART_COLORS）、theme/typography（FONT_FAMILY）
 * @source 外部模板收编（RVE notification-pop.tsx）
 */
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CHART_COLORS } from "../../../theme/colors";
import { FONT_FAMILY } from "../../../theme/typography";
import type { NotificationPopProps } from "./NotificationPop.types";

export const NotificationPop: React.FC<NotificationPopProps> = ({
  notifications,
  heading,
  cardWidth = 320,
  backgroundColor = "transparent",
  cardColor = "rgba(31, 41, 55, 0.9)",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: backgroundColor,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "flex-end",
        padding: "40px",
        overflow: "hidden",
        position: "relative",
        fontFamily: FONT_FAMILY,
      }}
    >
      {heading ? (
        <h2
          style={{
            position: "absolute",
            top: "40px",
            left: "40px",
            color: "white",
            fontSize: "1.8rem",
            fontWeight: "bold",
            fontFamily: FONT_FAMILY,
            margin: 0,
          }}
        >
          {heading}
        </h2>
      ) : null}

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "12px",
          alignItems: "flex-end",
        }}
      >
        {notifications.map((notif, i) => {
          const delay = notif.delay ?? i * 20;
          const delayedFrame = Math.max(0, frame - delay);
          const slideIn = spring({
            frame: delayedFrame,
            fps,
            config: { damping: 14, stiffness: 180, mass: 0.6 },
          });

          const translateX = interpolate(slideIn, [0, 1], [300, 0]);
          const opacity = interpolate(slideIn, [0, 1], [0, 1]);

          return (
            <div
              key={i}
              style={{
                transform: `translateX(${translateX}px)`,
                opacity,
                width: `${cardWidth}px`,
                padding: "16px",
                borderRadius: "12px",
                background: cardColor,
                border: "1px solid rgba(255, 255, 255, 0.1)",
                display: "flex",
                alignItems: "flex-start",
                gap: "12px",
                position: "relative",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  background: notif.color ?? CHART_COLORS[i % CHART_COLORS.length],
                  flexShrink: 0,
                }}
              />
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    color: "white",
                    fontSize: "0.95rem",
                    fontWeight: "600",
                    fontFamily: FONT_FAMILY,
                    marginBottom: "4px",
                  }}
                >
                  {notif.title}
                </div>
                <div
                  style={{
                    color: "#9ca3af",
                    fontSize: "0.8rem",
                    fontFamily: FONT_FAMILY,
                  }}
                >
                  {notif.body}
                </div>
              </div>
              {notif.badge ? (
                <div
                  style={{
                    position: "absolute",
                    top: "-6px",
                    right: "-6px",
                    width: "22px",
                    height: "22px",
                    borderRadius: "50%",
                    background: "#ef4444",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    color: "white",
                    fontSize: "0.7rem",
                    fontWeight: "bold",
                    fontFamily: FONT_FAMILY,
                  }}
                >
                  {notif.badge}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};
