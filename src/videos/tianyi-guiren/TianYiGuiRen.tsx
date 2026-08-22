/**
 * @module videos/tianyi-guiren/TianYiGuiRen
 * @description 天乙贵人科普动画（SVG 圆环版）。七段分镜：
 *              标题→机缘→口诀圆环→查法区分牛羊放大→属相参考→机遇积累→收尾定格。
 *              时间轴按 public/guiren.mp3 实测配音对齐（见 ./config）。
 * @props showSubtitle / includeAudio
 * @deps ../../theme, ../../components, ../../animations, ../../lib, ../../data/branches
 */
import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { BG_COLOR, TEXT_DARK, TEXT_LIGHT, GOLD } from "../../theme/colors";
import { getLayout } from "../../theme/layouts";
import { BRANCHES, getBranchPosition } from "../../data/branches";
import { BranchNode } from "../../components/BranchNode";
import { Subtitle } from "../../components/Subtitle";
import { flash3, FLASH_TOTAL } from "../../animations/flash";
import { LAYOUT, TIMING, TOTAL_FRAMES } from "./config";
import { RULES, SUBTITLES } from "./data";
import type { RenderConfig } from "../../types/render";

export const TianYiGuiRen: React.FC<{
  renderConfig: RenderConfig;
}> = ({ renderConfig }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const L = getLayout(LAYOUT, width, height);
  const cx = width / 2;
  const cy = height / 2 + L.cyOffset;
  const positions = BRANCHES.map((_, i) => getBranchPosition(i, cx, cy, L.RING_RADIUS));

  const {
    V1_E,
    V2_S,
    V2_E,
    V3_S,
    V3_E,
    V4_S,
    V4_E,
    V5_S,
    V5_E,
    V6_S,
    V6_E,
    V7_S,
    OX_START,
  } = TIMING;

  // ---------- 段1 标题 ----------
  const v1Opacity = interpolate(frame, [0, 20, V1_E - 12, V1_E], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const v1Scale = interpolate(frame, [0, 20], [0.9, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const v1SubOpacity = interpolate(
    frame,
    [30, 50, V1_E - 12, V1_E],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // ---------- 段2 机缘 ----------
  const v2Opacity = interpolate(
    frame,
    [V2_S + 10, V2_S + 40, V2_E - 15, V2_E],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // ---------- 段3 节点分批淡入 ----------
  const nodeFadeStart = V3_S + 30;
  const getNodeOpacity = (i: number) => {
    const s = nodeFadeStart + i * 8;
    return interpolate(frame, [s, s + 20], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };
  const dimOthers = interpolate(
    frame,
    [V4_S + 10, V4_S + 40, V6_S, V6_S + 30],
    [1, 0.3, 0.3, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // ---------- 段3 口诀面板 ----------
  const panelOpacity = interpolate(
    frame,
    [V3_S, V3_S + 30, V4_S, V4_S + 20],
    [0, 1, 1, 0.25],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const getRuleOpacity = (r: number) => {
    const s = RULES[r].start;
    return interpolate(frame, [s - 25, s], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };
  const currentRule = RULES.findIndex(
    (r) => frame >= r.start && frame < r.start + FLASH_TOTAL,
  );
  const getNodeGlow = (i: number) => {
    const rule = RULES.find((r) => r.indices.includes(i));
    const g1 = rule ? flash3(frame, rule.start) : 0;
    const g2 = i === 1 || i === 7 ? flash3(frame, OX_START) : 0;
    return Math.max(g1, g2);
  };

  // ---------- 段4 牛羊放大 ----------
  const oxScale = interpolate(
    frame,
    [OX_START, OX_START + 25, V5_S, V5_S + 30],
    [1, L.AVATAR_SIZE_BIG / L.AVATAR_SIZE, L.AVATAR_SIZE_BIG / L.AVATAR_SIZE, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const getNodeScale = (i: number) => {
    const base = interpolate(
      frame,
      [nodeFadeStart + i * 8, nodeFadeStart + i * 8 + 20],
      [0.5, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
    return base * (i === 1 || i === 7 ? oxScale : 1);
  };

  // ---------- 段4 注释/示例卡 ----------
  const noteOpacity = interpolate(
    frame,
    [V4_S + 15, V4_S + 45, V5_S - 20, V5_S],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const exampleOpacity = interpolate(
    frame,
    [OX_START, OX_START + 25, V5_S - 20, V5_S],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // ---------- 段5/6 提示 ----------
  const hint5Opacity = interpolate(
    frame,
    [V5_S + 20, V5_S + 50, V6_S - 20, V6_S],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const hint6Opacity = interpolate(
    frame,
    [V6_S + 20, V6_S + 50, V7_S - 20, V7_S],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // ---------- 段7 收尾 ----------
  const v7Opacity = interpolate(frame, [V7_S + 20, V7_S + 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------- 字幕 ----------
  const activeSub = SUBTITLES.find((s) => frame >= s.start && frame < s.end);
  const subOpacity = activeSub
    ? interpolate(
        frame,
        [activeSub.start, activeSub.start + 6, activeSub.end - 6, activeSub.end],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 0;

  // ---------- 圆环线淡入 ----------
  const ringOpacity = interpolate(frame, [V3_S + 10, V3_S + 40], [0, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_COLOR }}>
      {/* 圆环线 */}
      <svg width={width} height={height} style={{ position: "absolute" }}>
        <circle
          cx={cx}
          cy={cy}
          r={L.RING_RADIUS}
          fill="none"
          stroke={TEXT_LIGHT}
          strokeWidth={1.5}
          strokeDasharray="8 8"
          opacity={ringOpacity}
        />
      </svg>

      {/* 12 地支节点 */}
      <svg width={width} height={height} style={{ position: "absolute" }}>
        <defs>
          {BRANCHES.map((b) => (
            <clipPath key={`clip-${b.zodiac}`} id={`clip-${b.zodiac}`}>
              <circle cx={0} cy={0} r={L.AVATAR_SIZE / 2} />
            </clipPath>
          ))}
        </defs>
        {BRANCHES.map((b, i) => (
          <BranchNode
            key={b.name}
            branch={b}
            x={positions[i].x}
            y={positions[i].y}
            opacity={getNodeOpacity(i) * (i === 1 || i === 7 ? 1 : dimOthers)}
            scale={getNodeScale(i)}
            glow={getNodeGlow(i)}
            nodeRadius={L.NODE_RADIUS}
            variant="avatar"
            avatarSize={L.AVATAR_SIZE}
            clipId={`clip-${b.zodiac}`}
            glowColor={GOLD}
          />
        ))}
      </svg>

      {/* 段1 标题 */}
      <div
        style={{
          position: "absolute",
          top: L.titleY,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: v1Opacity,
          transform: `scale(${v1Scale})`,
        }}
      >
        <div
          style={{
            fontSize: L.titleFontSize,
            fontWeight: 700,
            color: TEXT_DARK,
            letterSpacing: 10,
          }}
        >
          怎么找天乙贵人
        </div>
        <div
          style={{
            marginTop: 26,
            fontSize: L.noteFontSize,
            fontWeight: 500,
            color: TEXT_LIGHT,
            letterSpacing: 4,
            opacity: v1SubOpacity,
          }}
        >
          贵人在哪里呢？为什么我就遇不上贵人？
        </div>
      </div>

      {/* 段2 机缘 */}
      <div
        style={{
          position: "absolute",
          top: L.centerTop,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: v2Opacity,
        }}
      >
        <div
          style={{
            fontSize: L.centerFontSize,
            fontWeight: 700,
            color: GOLD,
            letterSpacing: 8,
          }}
        >
          天乙贵人
        </div>
        <div
          style={{
            marginTop: 24,
            fontSize: L.hintFontSize,
            fontWeight: 500,
            color: TEXT_DARK,
            letterSpacing: 4,
          }}
        >
          ＝ 点拨相助的机缘
        </div>
      </div>

      {/* 段3 口诀面板 */}
      <div
        style={{
          position: "absolute",
          top: L.panelTop,
          left: L.panelLeft,
          width: width - L.panelLeft * 2,
          textAlign: "center",
          opacity: panelOpacity,
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "26px 48px",
            background: "rgba(255,255,255,0.85)",
            borderRadius: 18,
            border: "1px solid rgba(184,134,11,0.35)",
            boxShadow: "0 6px 24px rgba(0,0,0,0.06)",
          }}
        >
          {RULES.map((r, idx) => (
            <div
              key={r.text}
              style={{
                fontSize: L.panelFontSize,
                fontWeight: currentRule === idx ? 800 : 500,
                color: currentRule === idx ? GOLD : TEXT_DARK,
                letterSpacing: 6,
                lineHeight: 1.9,
                opacity: getRuleOpacity(idx),
              }}
            >
              {r.text}
            </div>
          ))}
        </div>
      </div>

      {/* 段4 查法区分 */}
      <div
        style={{
          position: "absolute",
          top: width >= height ? L.titleY : 620,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: noteOpacity,
        }}
      >
        <div
          style={{
            display: "inline-block",
            textAlign: "left",
            padding: "22px 40px",
            background: "rgba(255,255,255,0.9)",
            borderRadius: 16,
            border: "1px solid rgba(184,134,11,0.4)",
          }}
        >
          <div
            style={{
              fontSize: L.noteFontSize,
              fontWeight: 800,
              color: TEXT_DARK,
              letterSpacing: 6,
              marginBottom: 14,
              textAlign: "center",
            }}
          >
            查法区分
          </div>
          <div style={{ fontSize: L.noteFontSize * 0.8, color: "#2E7D32", fontWeight: 600 }}>
            ✅ 子平法：看出生当日日干
          </div>
          <div
            style={{
              fontSize: L.noteFontSize * 0.8,
              color: "#C62828",
              fontWeight: 600,
              marginTop: 8,
            }}
          >
            ⚠️ 民间流传：看出生年干
          </div>
        </div>
      </div>

      {/* 段4 示例卡 */}
      <div
        style={{
          position: "absolute",
          top: L.hintTop,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: exampleOpacity,
        }}
      >
        <div
          style={{
            display: "inline-block",
            textAlign: "left",
            padding: "20px 36px",
            background: "rgba(255,255,255,0.92)",
            borderRadius: 16,
            border: "1px solid rgba(184,134,11,0.4)",
          }}
        >
          <div style={{ fontSize: L.noteFontSize * 0.8, fontWeight: 700, color: GOLD, marginBottom: 8 }}>
            示例：日干为庚
          </div>
          <div style={{ fontSize: L.noteFontSize * 0.8, color: TEXT_DARK, fontWeight: 600, marginBottom: 8 }}>
            贵人地支：丑、未（牛、羊）
          </div>
          <div style={{ fontSize: L.noteFontSize * 0.72, color: TEXT_LIGHT, fontWeight: 500 }}>
            八字任意柱见丑 / 未，即为命带贵人
          </div>
        </div>
      </div>

      {/* 段5 提示 */}
      <div
        style={{
          position: "absolute",
          top: L.centerTop,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: hint5Opacity,
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "18px 40px",
            background: "rgba(255,255,255,0.85)",
            borderRadius: 14,
            fontSize: L.hintFontSize,
            fontWeight: 600,
            color: TEXT_DARK,
            letterSpacing: 3,
          }}
        >
          属相仅作参考，不代表必定是贵人
        </div>
      </div>

      {/* 段6 提示 */}
      <div
        style={{
          position: "absolute",
          top: L.centerTop,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: hint6Opacity,
        }}
      >
        <div
          style={{
            display: "inline-block",
            padding: "18px 40px",
            background: "rgba(255,255,255,0.85)",
            borderRadius: 14,
            fontSize: L.hintFontSize,
            fontWeight: 600,
            color: TEXT_DARK,
            letterSpacing: 3,
          }}
        >
          贵人只是机遇，仍需要自身积累
        </div>
      </div>

      {/* 段7 收尾 */}
      <div
        style={{
          position: "absolute",
          top: L.centerTop,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: v7Opacity,
        }}
      >
        <div
          style={{
            fontSize: L.titleFontSize * 0.85,
            fontWeight: 700,
            color: TEXT_DARK,
            letterSpacing: 8,
          }}
        >
          水不润无根草
        </div>
        <div
          style={{
            marginTop: 20,
            fontSize: L.titleFontSize * 0.85,
            fontWeight: 700,
            color: GOLD,
            letterSpacing: 8,
          }}
        >
          天不助无福人
        </div>
      </div>

      {/* 字幕（renderConfig.includeSubtitles=false 时画面不带字幕，SRT 由渲染管线按 exportSubtitleFile 单独导出） */}
      {renderConfig.includeSubtitles && (
        <Subtitle
          text={activeSub ? activeSub.text : null}
          opacity={subOpacity}
          fontSize={L.subtitleFontSize}
          top={L.subtitleTop}
        />
      )}

      {/* 配音 */}
      {renderConfig.includeAudio && <Audio src={staticFile("guiren.mp3")} />}
    </AbsoluteFill>
  );
};

export const guirenDurationInFrames = TOTAL_FRAMES;
