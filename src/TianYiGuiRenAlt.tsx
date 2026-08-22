import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ============== 基础配色 ==============
const BG_COLOR = "#F8F5EE";
const TEXT_DARK = "#2A2A2A";
const TEXT_LIGHT = "#7A7A7A";
const GOLD = "#B8860B";

const WUXING_COLOR: Record<string, string> = {
  木: "#4CAF50",
  火: "#F44336",
  土: "#CD853F",
  金: "#FFD700",
  水: "#2196F3",
};

// ============== 十二地支数据(与用户参考结构一致) ==============
const dizhiList = [
  { dizhi: "子", shengxiao: "鼠", wuxing: "水" },
  { dizhi: "丑", shengxiao: "牛", wuxing: "土" },
  { dizhi: "寅", shengxiao: "虎", wuxing: "木" },
  { dizhi: "卯", shengxiao: "兔", wuxing: "木" },
  { dizhi: "辰", shengxiao: "龙", wuxing: "土" },
  { dizhi: "巳", shengxiao: "蛇", wuxing: "火" },
  { dizhi: "午", shengxiao: "马", wuxing: "火" },
  { dizhi: "未", shengxiao: "羊", wuxing: "土" },
  { dizhi: "申", shengxiao: "猴", wuxing: "金" },
  { dizhi: "酉", shengxiao: "鸡", wuxing: "金" },
  { dizhi: "戌", shengxiao: "狗", wuxing: "土" },
  { dizhi: "亥", shengxiao: "猪", wuxing: "水" },
];

// 去水印头像(缺鼠→色圆兜底)
const AVATAR_FILES: Record<string, string | null> = {
  鼠: null,
  牛: "牛.png",
  虎: "虎.png",
  兔: "兔.png",
  龙: "龙.png",
  蛇: "蛇.png",
  马: "马.png",
  羊: "羊.png",
  猴: "猴.png",
  鸡: "鸡.png",
  狗: "狗.png",
  猪: "猪.png",
};

// ============== 布局(竖屏 1080×1920,横屏兼容) ==============
const LAYOUT_PORTRAIT = {
  RING_RADIUS: 360,
  AVATAR_SIZE: 44,
  AVATAR_SIZE_BIG: 70,
  cyOffset: 120,
  titleY: 360,
  centerTop: 620,
  panelTop: 1510,
  panelLeft: 150,
  hintTop: 1720,
  subtitleTop: 90,
  footerBottom: 150,
  titleFontSize: 92,
  centerFontSize: 76,
  panelFontSize: 42,
  hintFontSize: 40,
  subtitleFontSize: 34,
  noteFontSize: 40,
  dizhiFontSize: 22,
};
const LAYOUT_LANDSCAPE = {
  RING_RADIUS: 330,
  AVATAR_SIZE: 48,
  AVATAR_SIZE_BIG: 76,
  cyOffset: 80,
  titleY: 160,
  centerTop: 330,
  panelTop: 700,
  panelLeft: 1380,
  hintTop: 950,
  subtitleTop: 60,
  footerBottom: 80,
  titleFontSize: 80,
  centerFontSize: 64,
  panelFontSize: 34,
  hintFontSize: 34,
  subtitleFontSize: 30,
  noteFontSize: 34,
  dizhiFontSize: 22,
};

// ============== 时序(2430帧/81s,按 guiren.mp3 实测) ==============
const sec = (s: number) => Math.round(s * 30);
const V1_E = sec(2.84);
const V2_S = sec(3.44);
const V2_E = sec(10.53);
const V3_S = sec(10.998);
const V3_E = sec(24.027);
const V4_S = sec(24.814);
const V4_E = sec(52.444);
const V5_S = sec(55.13);
const V5_E = sec(62.16);
const V6_S = sec(63.471);
const V6_E = sec(73.511);
const V7_S = sec(77.704);
const V7_E = sec(80.196);
const TOTAL_FRAMES = 2430;

const RULES: { text: string; indices: number[]; start: number }[] = [
  { text: "甲戊庚牛羊", indices: [1, 7], start: sec(12.864) },
  { text: "乙己鼠猴乡", indices: [0, 8], start: sec(14.586) },
  { text: "丙丁猪鸡位", indices: [11, 9], start: sec(16.36) },
  { text: "壬癸兔蛇藏", indices: [3, 5], start: sec(18.452) },
  { text: "六辛逢马虎", indices: [6, 2], start: sec(20.744) },
];
const OX_START = sec(34.2); // 段4 牛羊放大起点

const SUBTITLES: { start: number; end: number; text: string }[] = [
  { start: sec(0.34), end: V1_E, text: "贵人在哪里呢,为什么我就遇不上贵人呢。" },
  { start: V2_S, end: V2_E, text: "传统命理中的天乙贵人,不是天上掉下来的好运,是危难之时点拨相助的人和机缘。" },
  { start: V3_S, end: V3_E, text: "天乙贵人口诀:甲戊庚牛羊,乙己鼠猴乡,丙丁猪鸡位,壬癸兔蛇藏,六辛逢马虎,此是贵人方。" },
  { start: V4_S, end: V4_E, text: "子平八字看出生当日日干,民间说法看年干。日干为庚,贵人地支丑未,对应生肖牛羊;任意一柱见丑未即命带贵人。" },
  { start: V5_S, end: V5_E, text: "现实里碰到属牛属羊的人,也可能成为贵人,但这只是参考信号,不能单靠属相下定论。" },
  { start: V6_S, end: V6_E, text: "就算命局带天乙贵人,也不会凭空帮你。贵人只是机遇信号,自身要有积累才抓得住。" },
  { start: V7_S, end: V7_E, text: "水不润无根草,天不助无福人。" },
];

// ============== 工具 ==============
const getCirclePoints = (cx: number, cy: number, r: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const rad = (Math.PI * 2 * i) / count - Math.PI / 2; // 起点在正上方,顺时针
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  });

const FLASH_ON = 8;
const FLASH_OFF = 6;
const FLASH_TOTAL = 3 * (FLASH_ON + FLASH_OFF);
const flash3 = (frame: number, start: number): number => {
  const t = frame - start;
  if (t < 0 || t >= FLASH_TOTAL) return 0;
  const phase = t % (FLASH_ON + FLASH_OFF);
  if (phase >= FLASH_ON) return 0;
  return Math.min(1, phase / 2);
};

// ============== 子组件:地支节点(div+Img 风格) ==============
type ZhiNodeProps = {
  x: number;
  y: number;
  dizhi: string;
  shengxiao: string;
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
  dizhi,
  shengxiao,
  wuxing,
  opacity,
  scale,
  glow,
  avatarSize,
  dizhiFontSize,
}) => {
  const color = WUXING_COLOR[wuxing];
  const file = AVATAR_FILES[shengxiao];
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
          boxShadow: glow > 0 ? `0 0 ${14 + glow * 20}px ${glow * 7}px rgba(184,134,11,${0.35 + glow * 0.55})` : "none",
        }}
      >
        {file ? (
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
              src={staticFile(`12shengxiao-clean/${file}`)}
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
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: dizhiFontSize,
              fontWeight: 700,
            }}
          >
            {dizhi}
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
        {dizhi}
      </div>
    </div>
  );
};

// ============== 主组件 ==============
export const TianYiGuiRenAlt: React.FC<{
  showSubtitle?: boolean;
  includeAudio?: boolean;
}> = ({ showSubtitle = true, includeAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const L = width >= height ? LAYOUT_LANDSCAPE : LAYOUT_PORTRAIT;
  const cx = width / 2;
  const cy = height / 2 + L.cyOffset;
  const points = getCirclePoints(cx, cy, L.RING_RADIUS, 12);

  // ---------- 段1 标题 ----------
  const v1Opacity = interpolate(frame, [0, 20, V1_E - 12, V1_E], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const v1Scale = interpolate(frame, [0, 20], [0.9, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const v1SubOpacity = interpolate(frame, [30, 50, V1_E - 12, V1_E], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ---------- 段2 机缘 ----------
  const v2Opacity = interpolate(frame, [V2_S + 10, V2_S + 40, V2_E - 15, V2_E], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ---------- 段3 节点分批淡入 ----------
  const nodeFadeStart = V3_S + 30;
  const getNodeOpacity = (i: number) => {
    const s = nodeFadeStart + i * 8;
    return interpolate(frame, [s, s + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  const dimOthers = interpolate(frame, [V4_S + 10, V4_S + 40, V6_S, V6_S + 30], [1, 0.3, 0.3, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ---------- 段3 口诀面板 ----------
  const panelOpacity = interpolate(frame, [V3_S, V3_S + 30, V4_S, V4_S + 20], [0, 1, 1, 0.25], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const getRuleOpacity = (r: number) => {
    const s = RULES[r].start;
    return interpolate(frame, [s - 25, s], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  };
  const currentRule = RULES.findIndex((r) => frame >= r.start && frame < r.start + FLASH_TOTAL);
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
    const base = interpolate(frame, [nodeFadeStart + i * 8, nodeFadeStart + i * 8 + 20], [0.5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return base * (i === 1 || i === 7 ? oxScale : 1);
  };

  // ---------- 段4 注释/示例卡 ----------
  const noteOpacity = interpolate(frame, [V4_S + 15, V4_S + 45, V5_S - 20, V5_S], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const exampleOpacity = interpolate(frame, [OX_START, OX_START + 25, V5_S - 20, V5_S], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ---------- 段5/6 提示 ----------
  const hint5Opacity = interpolate(frame, [V5_S + 20, V5_S + 50, V6_S - 20, V6_S], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hint6Opacity = interpolate(frame, [V6_S + 20, V6_S + 50, V7_S - 20, V7_S], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ---------- 段7 收尾 ----------
  const v7Opacity = interpolate(frame, [V7_S + 20, V7_S + 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // ---------- 字幕 ----------
  const activeSub = SUBTITLES.find((s) => frame >= s.start && frame < s.end);
  const subOpacity = activeSub
    ? interpolate(frame, [activeSub.start, activeSub.start + 6, activeSub.end - 6, activeSub.end], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;

  // 圆环线淡入
  const ringOpacity = interpolate(frame, [V3_S + 10, V3_S + 40], [0, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: BG_COLOR }}>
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
      {dizhiList.map((item, idx) => (
        <ZhiNode
          key={item.dizhi}
          x={points[idx].x}
          y={points[idx].y}
          dizhi={item.dizhi}
          shengxiao={item.shengxiao}
          wuxing={item.wuxing}
          opacity={getNodeOpacity(idx) * (idx === 1 || idx === 7 ? 1 : dimOthers)}
          scale={getNodeScale(idx)}
          glow={getNodeGlow(idx)}
          avatarSize={L.AVATAR_SIZE}
          dizhiFontSize={L.dizhiFontSize}
        />
      ))}

      {/* 段1 标题 */}
      <div style={{ position: "absolute", top: L.titleY, left: 0, right: 0, textAlign: "center", opacity: v1Opacity, transform: `scale(${v1Scale})` }}>
        <div style={{ fontSize: L.titleFontSize, fontWeight: 700, color: TEXT_DARK, letterSpacing: 10 }}>怎么找天乙贵人</div>
        <div style={{ marginTop: 26, fontSize: L.noteFontSize, fontWeight: 500, color: TEXT_LIGHT, letterSpacing: 4, opacity: v1SubOpacity }}>
          贵人在哪里呢？为什么我就遇不上贵人？
        </div>
      </div>

      {/* 段2 机缘 */}
      <div style={{ position: "absolute", top: L.centerTop, left: 0, right: 0, textAlign: "center", opacity: v2Opacity }}>
        <div style={{ fontSize: L.centerFontSize, fontWeight: 700, color: GOLD, letterSpacing: 8 }}>天乙贵人</div>
        <div style={{ marginTop: 24, fontSize: L.hintFontSize, fontWeight: 500, color: TEXT_DARK, letterSpacing: 4 }}>＝ 点拨相助的机缘</div>
      </div>

      {/* 段3 口诀面板 */}
      <div style={{ position: "absolute", top: L.panelTop, left: L.panelLeft, width: width - L.panelLeft * 2, textAlign: "center", opacity: panelOpacity }}>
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
      <div style={{ position: "absolute", top: width >= height ? L.titleY : 620, left: 0, right: 0, textAlign: "center", opacity: noteOpacity }}>
        <div style={{ display: "inline-block", textAlign: "left", padding: "22px 40px", background: "rgba(255,255,255,0.9)", borderRadius: 16, border: "1px solid rgba(184,134,11,0.4)" }}>
          <div style={{ fontSize: L.noteFontSize, fontWeight: 800, color: TEXT_DARK, letterSpacing: 6, marginBottom: 14, textAlign: "center" }}>查法区分</div>
          <div style={{ fontSize: L.noteFontSize * 0.8, color: "#2E7D32", fontWeight: 600 }}>✅ 子平法：看出生当日日干</div>
          <div style={{ fontSize: L.noteFontSize * 0.8, color: "#C62828", fontWeight: 600, marginTop: 8 }}>⚠️ 民间流传：看出生年干</div>
        </div>
      </div>

      {/* 段4 示例卡 */}
      <div style={{ position: "absolute", top: L.hintTop, left: 0, right: 0, textAlign: "center", opacity: exampleOpacity }}>
        <div style={{ display: "inline-block", textAlign: "left", padding: "20px 36px", background: "rgba(255,255,255,0.92)", borderRadius: 16, border: "1px solid rgba(184,134,11,0.4)" }}>
          <div style={{ fontSize: L.noteFontSize * 0.8, fontWeight: 700, color: GOLD, marginBottom: 8 }}>示例：日干为庚</div>
          <div style={{ fontSize: L.noteFontSize * 0.8, color: TEXT_DARK, fontWeight: 600, marginBottom: 8 }}>贵人地支：丑、未（牛、羊）</div>
          <div style={{ fontSize: L.noteFontSize * 0.72, color: TEXT_LIGHT, fontWeight: 500 }}>八字任意柱见丑 / 未，即为命带贵人</div>
        </div>
      </div>

      {/* 段5 提示 */}
      <div style={{ position: "absolute", top: L.centerTop, left: 0, right: 0, textAlign: "center", opacity: hint5Opacity }}>
        <div style={{ display: "inline-block", padding: "18px 40px", background: "rgba(255,255,255,0.85)", borderRadius: 14, fontSize: L.hintFontSize, fontWeight: 600, color: TEXT_DARK, letterSpacing: 3 }}>
          属相仅作参考，不代表必定是贵人
        </div>
      </div>

      {/* 段6 提示 */}
      <div style={{ position: "absolute", top: L.centerTop, left: 0, right: 0, textAlign: "center", opacity: hint6Opacity }}>
        <div style={{ display: "inline-block", padding: "18px 40px", background: "rgba(255,255,255,0.85)", borderRadius: 14, fontSize: L.hintFontSize, fontWeight: 600, color: TEXT_DARK, letterSpacing: 3 }}>
          贵人只是机遇，仍需要自身积累
        </div>
      </div>

      {/* 段7 收尾 */}
      <div style={{ position: "absolute", top: L.centerTop, left: 0, right: 0, textAlign: "center", opacity: v7Opacity }}>
        <div style={{ fontSize: L.titleFontSize * 0.85, fontWeight: 700, color: TEXT_DARK, letterSpacing: 8 }}>水不润无根草</div>
        <div style={{ marginTop: 20, fontSize: L.titleFontSize * 0.85, fontWeight: 700, color: GOLD, letterSpacing: 8 }}>天不助无福人</div>
      </div>

      {/* 字幕 */}
      {showSubtitle && activeSub && (
        <div style={{ position: "absolute", top: L.subtitleTop, left: 0, right: 0, textAlign: "center", opacity: subOpacity, pointerEvents: "none" }}>
          <div
            style={{
              display: "inline-block",
              fontSize: L.subtitleFontSize,
              fontWeight: 500,
              color: TEXT_DARK,
              letterSpacing: 2,
              padding: "10px 28px",
              background: "rgba(255,255,255,0.82)",
              borderTop: "1px solid rgba(0,0,0,0.08)",
              borderBottom: "1px solid rgba(0,0,0,0.08)",
              maxWidth: "88%",
            }}
          >
            {activeSub.text}
          </div>
        </div>
      )}

      {/* 配音 */}
      {includeAudio && <Audio src={staticFile("guiren.mp3")} />}
    </AbsoluteFill>
  );
};

export const guirenAltDurationInFrames = TOTAL_FRAMES;
