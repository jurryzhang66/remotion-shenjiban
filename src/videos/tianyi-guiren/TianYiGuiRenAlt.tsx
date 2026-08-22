/**
 * @module videos/tianyi-guiren/TianYiGuiRenAlt
 * @description 天乙贵人（简化版，div+Img+Sequence 风格，与 SVG 版对比候选）。
 *              与 TianYiGuiRen 共用时序/布局/数据，仅渲染层不同。
 * @props showSubtitle / includeAudio / showRing（默认 false：不显示 12 地支圆环）
 * @deps ../../theme, ../../components, ../../animations, ../../lib, ../../data/branches
 */
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BG_COLOR,
  TEXT_DARK,
  TEXT_LIGHT,
  GOLD,
  WUXING_COLORS,
  wuxingTextColor,
  type Wuxing,
} from "../../theme/colors";
import { getLayout } from "../../theme/layouts";
import { BRANCHES, AVATAR_FILES, AVATAR_DIR } from "../../data/branches";
import { STEMS } from "../../data/stems";
import { Subtitle } from "../../components/Subtitle";
import { flash3, FLASH_TOTAL } from "../../animations/flash";
import { LAYOUT, TIMING, TOTAL_FRAMES } from "./config";
import { sec } from "../../lib/time";
import { RULES, SUBTITLES } from "./data";
import type { RenderConfig } from "../../types/render";

// 生肖头像兜底：缺图(鼠)用色圆+地支字
const fallbackFor = (zodiac: string): boolean => !AVATAR_FILES[zodiac];

const getCirclePoints = (cx: number, cy: number, r: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const rad = (Math.PI * 2 * i) / count - Math.PI / 2;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  });

type ZhiNodeProps = {
  x: number;
  y: number;
  name: string;
  zodiac: string;
  wuxing: string;
  opacity: number;
  scale: number;
  glow: number;
  avatarSize: number;
  dizhiFontSize: number;
};

const ZhiNode: React.FC<ZhiNodeProps> = ({
  x,
  y,
  name,
  zodiac,
  wuxing,
  opacity,
  scale,
  glow,
  avatarSize,
  dizhiFontSize,
}) => {
  const color = WUXING_COLORS[wuxing];
  const file = AVATAR_FILES[zodiac];
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-50%) scale(${scale})`,
        transformOrigin: "center",
        opacity,
      }}
    >
      <div
        style={{
          width: avatarSize + 14,
          height: avatarSize + 14,
          borderRadius: "50%",
          background: color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          // 金=白圆在米白背景上需深描边才可见
          border: wuxing === "金" ? "2px solid rgba(0,0,0,0.28)" : "none",
          boxShadow:
            glow > 0
              ? `0 0 ${14 + glow * 20}px ${glow * 7}px rgba(184,134,11,${0.35 + glow * 0.55})`
              : "none",
        }}
      >
        {file && !fallbackFor(zodiac) ? (
          <div
            style={{
              width: avatarSize,
              height: avatarSize,
              borderRadius: "50%",
              overflow: "hidden",
              background: "#fff",
            }}
          >
            <Img
              src={staticFile(`${AVATAR_DIR}/${file}`)}
              width={avatarSize}
              height={avatarSize}
              style={{ objectFit: "cover" }}
            />
          </div>
        ) : (
          <div
            style={{
              width: avatarSize,
              height: avatarSize,
              borderRadius: "50%",
              background: color,
              color: wuxingTextColor(wuxing as Wuxing),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: dizhiFontSize,
              fontWeight: 700,
            }}
          >
            {name}
          </div>
        )}
      </div>
      <div
        style={{
          textAlign: "center",
          fontSize: dizhiFontSize,
          marginTop: 4,
          fontWeight: 700,
          color: TEXT_DARK,
          textShadow: "0 1px 2px rgba(255,255,255,0.9)",
        }}
      >
        {name}
      </div>
    </div>
  );
};

export const TianYiGuiRenAlt: React.FC<{
  renderConfig: RenderConfig;
  /** 是否显示 12 地支圆环（默认 false：Alt 简化版不显示圆环） */
  showRing?: boolean;
}> = ({ renderConfig, showRing = false }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const L = getLayout(LAYOUT, width, height);
  const cx = width / 2;
  const cy = height / 2 + L.cyOffset;
  const points = getCirclePoints(cx, cy, L.RING_RADIUS, 12);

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
  // 主标题"天乙贵人"：淡入后常驻，不消失
  const guirenTitleOpacity = interpolate(
    frame,
    [V2_S + 10, V2_S + 40],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  // 第10秒附近从中间移到顶部（titleY）：移动窗口减半，速度×2
  const guirenTitleTop = interpolate(
    frame,
    [V2_E - 20, V2_E + 18],
    [L.centerTop, L.titleY],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  // 副标题"＝ 点拨相助的机缘"：随段2 正常淡出
  const v2SubOpacity = interpolate(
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
  // 25秒后（V4_S+15 起）完全淡出消失
  const panelOpacity = interpolate(
    frame,
    [V3_S, V3_S + 30, V4_S + 15, V4_S + 45],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  // 25秒后缩小（1 → 0.7）配合消失
  const panelScale = interpolate(frame, [V4_S + 15, V4_S + 45], [1, 0.7], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 面板滑入：从下方移入屏幕中心
  const panelSlideY = interpolate(frame, [V3_S, V3_S + 45], [140, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 无圆环（Alt 默认）时口诀面板垂直居中于屏幕中心；有圆环/横屏保持布局表原值
  const isPortrait = height > width;
  // 竖屏无圆环时口诀文字：42→56→73（再放大30%），面板按新字高重新居中
  const panelFontSize = !showRing && isPortrait ? 73 : L.panelFontSize;
  const panelTop = !showRing && isPortrait ? Math.round(cy - 340) : L.panelTop;
  // 查法区分文字：从 3 倍回调到 2.1 倍（缩小 30%，标题 84，条目 67）
  const noteFontSize = L.noteFontSize * 2.1;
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

  // ---------- 段3 口诀节点闪示（每句口诀 → 对应两个地支节点；参考 TianYiGuiRen 的金色闪示） ----------
  // 槽位：竖屏面板两侧 cx±330，横屏 cx±460；垂直对齐口诀面板中心。
  const slotGap = isPortrait ? 330 : 460;
  const slotPanelFont = !showRing && isPortrait ? 73 : L.panelFontSize;
  const slotY = panelTop + (RULES.length * slotPanelFont * 1.9 + 52) / 2;
  const RULE_FADE_IN = 25;
  const RULE_FADE_OUT = 18;
  // 放大版槽位节点：头像 ≈ 圆环版的 2.3 倍（竖屏约 101px），地支字同步放大可看清
  const RULE_AVATAR_SIZE = Math.round(L.AVATAR_SIZE * 2.3);
  const RULE_DIZHI_SIZE = Math.round(L.dizhiFontSize * 1.4);
  // 每句口诀的显示窗口：[start-淡入, 下一句 start)；最后一句随口诀面板一起结束。
  // 淡出并入下一句淡入 → 两组节点在同一槽位交叉溶解，避免突兀。
  const activeRuleNodes = RULES.map((r, idx) => ({ r, idx })).filter(
    ({ r, idx }) => {
      const ns = idx < RULES.length - 1 ? RULES[idx + 1].start : V4_S + 15;
      return frame >= r.start - RULE_FADE_IN && frame < ns;
    },
  );

  // ---------- 十天干罗盘（竖屏：中心圆环，同12地支圆环布局、地支不显示；横屏：顶部一排） ----------
  // 时序：0.2s 引入 → 113帧 淡出；55s 再引入 → 78s 淡出
  const STEM_W1_S = 6; // 0.2s
  const STEM_W1_E = 113; // 3.77s
  const STEM_W2_S = sec(55);
  const STEM_W2_E = sec(78);
  const STEM_FADE = 15;
  const stemOpacity = Math.max(
    interpolate(
      frame,
      [STEM_W1_S, STEM_W1_S + STEM_FADE, STEM_W1_E, STEM_W1_E + STEM_FADE],
      [0, 1, 1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    ),
    interpolate(
      frame,
      [STEM_W2_S, STEM_W2_S + STEM_FADE, STEM_W2_E, STEM_W2_E + STEM_FADE],
      [0, 1, 1, 0],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    ),
  );
  // 竖屏：罗盘圆环中心（cy+60 偏下，避让段7 收尾 620-828），半径 300
  const STEM_RING_CX = cx;
  const STEM_RING_CY = cy + 60;
  const STEM_RING_RADIUS = 300;
  const STEM_NODE_R = 48; // 节点圆半径（原30，随字体×1.6 同步放大保持比例：字 33→53）
  // 天干罗盘方位（数学角：0°正右、逆时针、y 取负；位于 12 地支之间的中点，戊己居中不在此表）
  const STEM_ANGLES: Record<string, number> = {
    甲: 15,
    乙: -15,
    丙: -75,
    丁: -105,
    庚: -165,
    辛: 165,
    壬: 105,
    癸: 75,
  };
  // 横屏：保持顶部一排（字幕上方）
  const STEM_SIZE = 56;
  const stemTop = isPortrait ? 0 : 2;

  // ---------- 段4 牛羊放大 ----------
  const oxScale = interpolate(
    frame,
    [OX_START, OX_START + 25, V5_S, V5_S + 30],
    [
      1,
      L.AVATAR_SIZE_BIG / L.AVATAR_SIZE,
      L.AVATAR_SIZE_BIG / L.AVATAR_SIZE,
      1,
    ],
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
  // 查法区分：34 秒（OX_START 前）完全消失
  const noteOpacity = interpolate(
    frame,
    [V4_S + 15, V4_S + 45, OX_START - 35, OX_START + 5],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  // 示例卡：出现后 0.5 秒内从底部移动到屏幕中间并放大
  const exampleOpacity = interpolate(
    frame,
    [OX_START, OX_START + 20, V5_S - 20, V5_S],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const exampleProgress = interpolate(
    frame,
    [OX_START, OX_START + 15],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );
  // 竖屏：底部 → 屏幕中间；横屏：不移动
  const exampleTargetTop = height > width ? Math.round(cy - 160) : L.hintTop;
  const exampleTop =
    L.hintTop + (exampleTargetTop - L.hintTop) * exampleProgress;
  // 放大：竖屏 1 → 1.6，横屏 1 → 1.25
  const exampleScale = 1 + exampleProgress * (height > width ? 0.6 : 0.25);

  // ---------- 段4 牛羊头像：42.3s-43s 依次飘入（牛先羊后），位于示例卡下方 ----------
  const cattleFloatIn = (start: number) => {
    const op = interpolate(frame, [start, start + 10], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    const ty = interpolate(frame, [start, start + 10], [70, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return { opacity: op, translateY: ty };
  };
  const oxCattle = cattleFloatIn(sec(42.3));
  const oxSheep = cattleFloatIn(sec(42.9));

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
        [
          activeSub.start,
          activeSub.start + 6,
          activeSub.end - 6,
          activeSub.end,
        ],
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
      {/* 12 地支圆环（默认不显示） */}
      {showRing && (
        <>
          {/* 圆环线 */}
          <div
            style={{
              position: "absolute",
              left: cx,
              top: cy,
              width: L.RING_RADIUS * 2,
              height: L.RING_RADIUS * 2,
              borderRadius: "50%",
              border: "1.5px dashed rgba(122,122,122,0.7)",
              transform: "translate(-50%,-50%)",
              opacity: ringOpacity,
              pointerEvents: "none",
            }}
          />

          {/* 12 地支节点 */}
          {BRANCHES.map((item, idx) => (
            <ZhiNode
              key={item.name}
              x={points[idx].x}
              y={points[idx].y}
              name={item.name}
              zodiac={item.zodiac}
              wuxing={item.wuxing}
              opacity={
                getNodeOpacity(idx) * (idx === 1 || idx === 7 ? 1 : dimOthers)
              }
              scale={getNodeScale(idx)}
              glow={getNodeGlow(idx)}
              avatarSize={L.AVATAR_SIZE}
              dizhiFontSize={L.dizhiFontSize}
            />
          ))}
        </>
      )}
      {/* 十天干罗盘（0.2s→113帧；55s→78s）：竖屏 = 中心圆环（同12地支圆环，地支不显示；天干罗盘方位+戊己居中） */}
      {isPortrait ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width,
            height,
            opacity: stemOpacity,
            pointerEvents: "none",
          }}
        >
          {/* 圆环线（同地支圆环样式，虚线；地支字不显示） */}
          <div
            style={{
              position: "absolute",
              left: STEM_RING_CX,
              top: STEM_RING_CY,
              width: STEM_RING_RADIUS * 2,
              height: STEM_RING_RADIUS * 2,
              borderRadius: "50%",
              border: "1.5px dashed rgba(122,122,122,0.7)",
              transform: "translate(-50%,-50%)",
            }}
          />
          {/* 天干节点（地支之间的罗盘方位） */}
          {STEMS.map((s) => {
            const a = STEM_ANGLES[s.name];
            if (a === undefined) return null; // 戊己单独渲染
            const rad = (a * Math.PI) / 180;
            const x = STEM_RING_CX + STEM_RING_RADIUS * Math.cos(rad);
            const y = STEM_RING_CY - STEM_RING_RADIUS * Math.sin(rad);
            return (
              <div
                key={s.name}
                style={{
                  position: "absolute",
                  left: x,
                  top: y,
                  transform: "translate(-50%,-50%)",
                  width: STEM_NODE_R * 2,
                  height: STEM_NODE_R * 2,
                  borderRadius: "50%",
                  background: WUXING_COLORS[s.wuxing],
                  color: wuxingTextColor(s.wuxing),
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: STEM_NODE_R * 1.1,
                  fontWeight: 700,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                }}
              >
                {s.name}
              </div>
            );
          })}
          {/* 戊己：居中（中央土），与天干卡片同尺寸（96px），字号适配两个字 */}
          <div
            style={{
              position: "absolute",
              left: STEM_RING_CX,
              top: STEM_RING_CY,
              transform: "translate(-50%,-50%)",
              width: 96,
              height: 96,
              borderRadius: "50%",
              background: WUXING_COLORS["土"],
              color: wuxingTextColor("土"),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 40,
              fontWeight: 700,
              letterSpacing: 2,
              boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
            }}
          >
            戊己
          </div>
        </div>
      ) : (
        /* 横屏：顶部一排（简化，与旧版一致） */
        <div
          style={{
            position: "absolute",
            top: stemTop,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            gap: 14,
            opacity: stemOpacity,
          }}
        >
          {STEMS.map((s) => (
            <div
              key={s.name}
              style={{
                width: STEM_SIZE,
                height: STEM_SIZE,
                borderRadius: "50%",
                background: WUXING_COLORS[s.wuxing],
                color: wuxingTextColor(s.wuxing),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 32,
                fontWeight: 700,
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
              }}
            >
              {s.name}
            </div>
          ))}
        </div>
      )}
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
      {/* 段2 机缘 → 主标题"天乙贵人"常驻，第10秒移到顶部 */}
      <div
        style={{
          position: "absolute",
          top: guirenTitleTop,
          left: 0,
          right: 0,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontSize: L.centerFontSize,
            fontWeight: 700,
            color: GOLD,
            letterSpacing: 8,
            opacity: guirenTitleOpacity,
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
            opacity: v2SubOpacity,
          }}
        >
          ＝ 点拨相助的机缘
        </div>
      </div>
      {/* 段3 口诀面板 */}
      <div
        style={{
          position: "absolute",
          top: panelTop,
          left: L.panelLeft,
          width: width - L.panelLeft * 2,
          textAlign: "center",
          opacity: panelOpacity,
          transform: `translateY(${panelSlideY}px) scale(${panelScale})`,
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
                fontSize: panelFontSize,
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
      {/* 口诀节点闪示：每句口诀念到时，面板两侧闪示对应两个地支节点（金色闪3下 + 放大） */}
      {activeRuleNodes.map(({ r, idx }) => {
        const ns = idx < RULES.length - 1 ? RULES[idx + 1].start : V4_S + 15;
        const nodeOpacity = interpolate(
          frame,
          [r.start - RULE_FADE_IN, r.start, ns - RULE_FADE_OUT, ns],
          [0, 1, 1, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
        const nodeScale = interpolate(
          frame,
          [r.start - RULE_FADE_IN, r.start],
          [0.8, 1.2],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
        const nodeGlow = flash3(frame, r.start);
        return (
          <React.Fragment key={r.text}>
            {r.indices.map((bi, slot) => {
              const b = BRANCHES[bi];
              return (
                <ZhiNode
                  key={b.name}
                  x={slot === 0 ? cx - slotGap : cx + slotGap}
                  y={slotY}
                  name={b.name}
                  zodiac={b.zodiac}
                  wuxing={b.wuxing}
                  opacity={nodeOpacity}
                  scale={nodeScale}
                  glow={nodeGlow}
                  avatarSize={RULE_AVATAR_SIZE}
                  dizhiFontSize={RULE_DIZHI_SIZE}
                />
              );
            })}
          </React.Fragment>
        );
      })}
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
            maxWidth: width - 60,
            textAlign: "left",
            padding: "30px 56px",
            background: "rgba(255,255,255,0.9)",
            borderRadius: 16,
            border: "1px solid rgba(184,134,11,0.4)",
          }}
        >
          <div
            style={{
              fontSize: noteFontSize,
              fontWeight: 800,
              color: TEXT_DARK,
              letterSpacing: 6,
              marginBottom: 28,
              textAlign: "center",
              whiteSpace: "nowrap",
            }}
          >
            查法区分
          </div>
          <div
            style={{
              fontSize: noteFontSize * 0.8,
              color: "#2E7D32",
              fontWeight: 600,
            }}
          >
            ✅ 子平法：看出生当日日干
          </div>
          <div
            style={{
              fontSize: noteFontSize * 0.8,
              color: "#C62828",
              fontWeight: 600,
              marginTop: 16,
            }}
          >
            ⚠️ 民间流传：看出生年干
          </div>
        </div>
      </div>
      {/* 段4 示例卡（0.5秒内移入中间并放大） */}
      <div
        style={{
          position: "absolute",
          top: exampleTop,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: exampleOpacity,
          transform: `scale(${exampleScale})`,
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
          <div
            style={{
              fontSize: L.noteFontSize * 0.8,
              fontWeight: 700,
              color: GOLD,
              marginBottom: 8,
            }}
          >
            示例：日干为庚
          </div>
          <div
            style={{
              fontSize: L.noteFontSize * 0.8,
              color: TEXT_DARK,
              fontWeight: 600,
              marginBottom: 8,
            }}
          >
            贵人地支：丑、未（牛、羊）
          </div>
          <div
            style={{
              fontSize: L.noteFontSize * 0.72,
              color: TEXT_LIGHT,
              fontWeight: 500,
            }}
          >
            八字任意柱见丑 / 未，即为命带贵人
          </div>
        </div>
      </div>
      {/* 段4 牛羊头像：42.3s-43s 依次飘入（牛先羊后），位于示例卡下方 */}
      {(["牛", "羊"] as const).map((zodiac, i) => {
        const file = AVATAR_FILES[zodiac];
        if (!file) return null;
        const anim = i === 0 ? oxCattle : oxSheep;
        return (
          <Img
            key={zodiac}
            src={staticFile(`${AVATAR_DIR}/${file}`)}
            style={{
              position: "absolute",
              top: exampleTop + (height > width ? 480 : 300),
              left: cx + (i === 0 ? -280 : 280),
              width: 280,
              height: 280,
              borderRadius: "50%",
              objectFit: "cover",
              transform: `translate(-50%, ${anim.translateY}px)`,
              opacity: anim.opacity,
            }}
          />
        );
      })}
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
      {/* 牛羊闪现音效（42.3s/42.65s 播放） */}
      {renderConfig.includeAudio && (
        <>
          <Sequence from={sec(42.3)} durationInFrames={18} hidden>
            <Audio src={staticFile("ding-ox.mp3")} />
          </Sequence>
          <Sequence from={sec(42.9)} durationInFrames={18} hidden>
            <Audio src={staticFile("ding-sheep.mp3")} />
          </Sequence>
        </>
      )}
      {/* 配音 */}
      {renderConfig.includeAudio && <Audio src={staticFile("guiren.mp3")} />}
    </AbsoluteFill>
  );
};

export const guirenAltDurationInFrames = TOTAL_FRAMES;
