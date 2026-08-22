import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// ============== 基础配色(沿用五行生克系列) ==============
const BG_COLOR = "#F8F5EE"; // 浅米白背景
const TEXT_DARK = "#2A2A2A"; // 主文字色
const TEXT_LIGHT = "#7A7A7A"; // 副文字色
const GOLD = "#B8860B"; // 贵人主题强调色

const COLORS: Record<string, string> = {
  木: "#4CAF50",
  火: "#F44336",
  土: "#CD853F",
  金: "#FFD700",
  水: "#2196F3",
};

// ============== 十二地支数据 ==============
interface BranchInfo {
  name: string; // 地支汉字
  wuxing: "木" | "火" | "土" | "金" | "水";
  angleDeg: number;
  hour: string;
  month: string;
  zodiac: string; // 生肖
}
const BRANCHES: BranchInfo[] = [
  { name: "子", wuxing: "水", angleDeg: 90, hour: "23–1时", month: "冬月", zodiac: "鼠" },
  { name: "丑", wuxing: "土", angleDeg: 60, hour: "1–3时", month: "腊月", zodiac: "牛" },
  { name: "寅", wuxing: "木", angleDeg: 30, hour: "3–5时", month: "正月", zodiac: "虎" },
  { name: "卯", wuxing: "木", angleDeg: 0, hour: "5–7时", month: "二月", zodiac: "兔" },
  { name: "辰", wuxing: "土", angleDeg: -30, hour: "7–9时", month: "三月", zodiac: "龙" },
  { name: "巳", wuxing: "火", angleDeg: -60, hour: "9–11时", month: "四月", zodiac: "蛇" },
  { name: "午", wuxing: "火", angleDeg: -90, hour: "11–13时", month: "五月", zodiac: "马" },
  { name: "未", wuxing: "土", angleDeg: -120, hour: "13–15时", month: "六月", zodiac: "羊" },
  { name: "申", wuxing: "金", angleDeg: -150, hour: "15–17时", month: "七月", zodiac: "猴" },
  { name: "酉", wuxing: "金", angleDeg: 180, hour: "17–19时", month: "八月", zodiac: "鸡" },
  { name: "戌", wuxing: "土", angleDeg: 150, hour: "19–21时", month: "九月", zodiac: "狗" },
  { name: "亥", wuxing: "水", angleDeg: 120, hour: "21–23时", month: "十月", zodiac: "猪" },
];

// 生肖头像文件映射(去水印版,缺鼠→null 用色圆兜底)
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

// ============== 布局(竖屏为主,横屏兼容) ==============
interface Layout {
  RING_RADIUS: number;
  NODE_RADIUS: number; // 色圆半径
  AVATAR_SIZE: number; // 头像直径(44px)
  AVATAR_SIZE_BIG: number; // 段4 牛羊放大(70px)
  cyOffset: number; // 圆环中心纵偏移
  titleY: number; // 标题位置
  centerTop: number; // 中央大字层 top
  panelTop: number; // 口诀面板 top
  panelLeft: number; // 口诀面板 left
  hintTop: number; // 底部提示 top
  subtitleTop: number;
  footerBottom: number;
  titleFontSize: number;
  centerFontSize: number;
  panelFontSize: number;
  hintFontSize: number;
  subtitleFontSize: number;
  noteFontSize: number;
}
const LAYOUT_PORTRAIT: Layout = {
  RING_RADIUS: 360,
  NODE_RADIUS: 40,
  AVATAR_SIZE: 44,
  AVATAR_SIZE_BIG: 70,
  cyOffset: 120, // 圆环中心 960+120=1080,下缘 1440,给面板留空间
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
};
const LAYOUT_LANDSCAPE: Layout = {
  RING_RADIUS: 330,
  NODE_RADIUS: 44,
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
};

// ============== 时序(2430帧 / 30fps / 81s,按 public/guiren.mp3 实测对齐) ==============
// silencedetect(-45dB,d=0.12)实测:
//   段1 标题      [0.338 - 2.843s]
//   段2 机缘      [3.444 - 10.532s]
//   段3 口诀圆环  [10.998 - 24.027s]  口诀句:甲戊庚牛羊12.864 乙己鼠猴乡14.586
//                                        丙丁猪鸡位16.360 壬癸兔蛇藏18.452 六辛逢马虎20.744
//   段4 查法区分  [24.814 - 52.444s]  "举个例子"31.795  "庚→丑未牛羊"≈34.2
//   段5 属相参考  [55.130 - 62.160s]
//   段6 机遇积累  [63.471 - 73.511s]
//   段7 收尾定格  [77.704 - 80.196s]  音频尾 80.823s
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

// 口诀 5 行:文本 + 对应地支节点组(高亮闪动) + 配音实测起点
const RULES: { text: string; indices: number[]; start: number }[] = [
  { text: "甲戊庚牛羊", indices: [1, 7], start: sec(12.864) }, // 丑未→牛羊
  { text: "乙己鼠猴乡", indices: [0, 8], start: sec(14.586) }, // 子申→鼠猴
  { text: "丙丁猪鸡位", indices: [11, 9], start: sec(16.36) }, // 亥酉→猪鸡
  { text: "壬癸兔蛇藏", indices: [3, 5], start: sec(18.452) }, // 卯巳→兔蛇
  { text: "六辛逢马虎", indices: [6, 2], start: sec(20.744) }, // 午寅→马虎
];

// 段4 牛羊(丑未)放大 70px 起点:配音讲"庚→贵人地支丑未,生肖牛羊"≈34.2s
const OX_START = sec(34.2);

// 玉振/石磬音效素材暂缺(public 无文件),留接口;提供文件后填入 staticFile 路径即可
// const SOUND_JADE = staticFile("玉振.mp3");
// const SOUND_STONE = staticFile("石磬.mp3");

// ============== 字幕(7段,对齐实测) ==============
interface Subtitle {
  start: number;
  end: number;
  text: string;
}
const SUBTITLES: Subtitle[] = [
  { start: sec(0.34), end: V1_E, text: "贵人在哪里呢,为什么我就遇不上贵人呢。" },
  {
    start: V2_S,
    end: V2_E,
    text: "传统命理中的天乙贵人,不是天上掉下来的好运,是危难之时点拨相助的人和机缘。",
  },
  {
    start: V3_S,
    end: V3_E,
    text: "天乙贵人口诀:甲戊庚牛羊,乙己鼠猴乡,丙丁猪鸡位,壬癸兔蛇藏,六辛逢马虎,此是贵人方。",
  },
  {
    start: V4_S,
    end: V4_E,
    text: "子平八字看出生当日日干,民间说法看年干。日干为庚,贵人地支丑未,对应生肖牛羊;任意一柱见丑未即命带贵人。",
  },
  {
    start: V5_S,
    end: V5_E,
    text: "现实里碰到属牛属羊的人,也可能成为贵人,但这只是参考信号,不能单靠属相下定论。",
  },
  {
    start: V6_S,
    end: V6_E,
    text: "就算命局带天乙贵人,也不会凭空帮你。贵人只是机遇信号,自身要有积累才抓得住。",
  },
  { start: V7_S, end: V7_E, text: "水不润无根草,天不助无福人。" },
];

// ============== 工具 ==============
function getBranchPosition(i: number, cx: number, cy: number, radius: number) {
  const b = BRANCHES[i];
  const rad = (b.angleDeg * Math.PI) / 180;
  return { x: cx + radius * Math.cos(rad), y: cy - radius * Math.sin(rad) };
}

// 闪 3 下:每下亮 8 帧 / 灭 6 帧,返回 0~1 发光强度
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

// ============== 子组件:地支节点(头像+汉字+发光) ==============
interface NodeProps {
  branch: BranchInfo;
  x: number;
  y: number;
  opacity: number;
  scale: number;
  glow: number;
  avatarSize: number;
  nodeRadius: number;
  clipId: string;
}
const BranchNode: React.FC<NodeProps> = ({
  branch,
  x,
  y,
  opacity,
  scale,
  glow,
  avatarSize,
  nodeRadius,
  clipId,
}) => {
  const color = COLORS[branch.wuxing];
  const file = AVATAR_FILES[branch.zodiac];
  const showAvatar = file !== null;
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      opacity={opacity}
      style={{ transformOrigin: "center" }}
    >
      {glow > 0 && (
        <circle
          cx={0}
          cy={0}
          r={nodeRadius + 4 + glow * 10}
          fill="none"
          stroke={GOLD}
          strokeWidth={3 + glow * 4}
          opacity={0.25 + glow * 0.5}
        />
      )}
      {/* 外圈淡环 */}
      <circle cx={0} cy={0} r={nodeRadius + 6} fill="none" stroke={color} strokeWidth={1} opacity={0.35} />
      {/* 五行色底圆 */}
      <circle cx={0} cy={0} r={nodeRadius} fill={color} opacity={0.92} />
      <circle cx={0} cy={0} r={nodeRadius} fill="none" stroke="#FFFFFF" strokeWidth={2} />
      {/* 生肖头像(圆形裁剪) */}
      {showAvatar ? (
        <g clipPath={`url(#${clipId})`}>
          <image
            href={staticFile(`12shengxiao-clean/${file}`)}
            x={-avatarSize / 2}
            y={-avatarSize / 2}
            width={avatarSize}
            height={avatarSize}
            preserveAspectRatio="xMidYMid slice"
          />
        </g>
      ) : null}
      {/* 地支汉字(叠在头像下方) */}
      <text
        x={0}
        y={nodeRadius * 0.55}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={Math.round(nodeRadius * 0.75)}
        fontFamily="'Source Han Sans CN', 'Microsoft YaHei', sans-serif"
        fontWeight={700}
        fill="#FFFFFF"
        stroke="rgba(0,0,0,0.35)"
        strokeWidth={2}
        paintOrder="stroke"
      >
        {branch.name}
      </text>
    </g>
  );
};

// ============== 主组件 ==============
export const TianYiGuiRen: React.FC<{
  showSubtitle?: boolean;
  includeAudio?: boolean;
}> = ({ showSubtitle = true, includeAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const L = width >= height ? LAYOUT_LANDSCAPE : LAYOUT_PORTRAIT;
  const cx = width / 2;
  const cy = height / 2 + L.cyOffset;
  const positions = BRANCHES.map((_, i) => getBranchPosition(i, cx, cy, L.RING_RADIUS));

  // ---------- 段1:标题"怎么找天乙贵人" ----------
  const v1Opacity = interpolate(frame, [0, 20, V1_E - 12, V1_E], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const v1Scale = interpolate(frame, [0, 20], [0.9, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 钩子字幕弹出
  const v1SubOpacity = interpolate(frame, [30, 50, V1_E - 12, V1_E], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------- 段2:天乙贵人＝点拨相助的机缘 ----------
  const v2Opacity = interpolate(frame, [V2_S + 10, V2_S + 40, V2_E - 15, V2_E], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------- 段3:圆环节点分批淡入 ----------
  // 节点从 V3_S 后逐批淡入(每 8 帧一个,12 个共 96 帧)
  const nodeFadeStart = V3_S + 30;
  const getNodeOpacity = (i: number) => {
    const s = nodeFadeStart + i * 8;
    return interpolate(frame, [s, s + 20], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };
  // 段4 其余节点降透明(V4 内),段5 维持,段6 复原
  const dimOthers = interpolate(frame, [V4_S + 10, V4_S + 40, V6_S, V6_S + 30], [1, 0.3, 0.3, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------- 段3:口诀面板逐行淡入 + 节点高亮闪动 ----------
  const panelOpacity = interpolate(frame, [V3_S, V3_S + 30, V4_S, V4_S + 20], [0, 1, 1, 0.25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const getRuleOpacity = (r: number) => {
    const s = RULES[r].start;
    return interpolate(frame, [s - 25, s], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };
  // 当前正在念的口诀行高亮
  const currentRule = RULES.findIndex((r) => frame >= r.start && frame < r.start + FLASH_TOTAL);
  // 节点高亮 = 所属口诀行的闪动
  const getNodeGlow = (i: number) => {
    const rule = RULES.find((r) => r.indices.includes(i));
    const g1 = rule ? flash3(frame, rule.start) : 0;
    // 段4 牛羊重点闪动
    const g2 = i === 1 || i === 7 ? flash3(frame, OX_START) : 0;
    return Math.max(g1, g2);
  };

  // ---------- 段4:牛羊放大 70px(丑未),段5 恢复 44px ----------
  const oxScale = interpolate(
    frame,
    [OX_START, OX_START + 25, V5_S, V5_S + 30],
    [1, L.AVATAR_SIZE_BIG / L.AVATAR_SIZE, L.AVATAR_SIZE_BIG / L.AVATAR_SIZE, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const getNodeScale = (i: number) => {
    const base = interpolate(frame, [nodeFadeStart + i * 8, nodeFadeStart + i * 8 + 20], [0.5, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return base * (i === 1 || i === 7 ? oxScale : 1);
  };

  // ---------- 段4:查法区分注释卡 ----------
  const noteOpacity = interpolate(frame, [V4_S + 15, V4_S + 45, V5_S - 20, V5_S], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 段4:示例文字卡(约"举个例子"后弹出)
  const exampleOpacity = interpolate(frame, [OX_START, OX_START + 25, V5_S - 20, V5_S], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------- 段5/段6 提示文字 ----------
  const hint5Opacity = interpolate(frame, [V5_S + 20, V5_S + 50, V6_S - 20, V6_S], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hint6Opacity = interpolate(frame, [V6_S + 20, V6_S + 50, V7_S - 20, V7_S], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------- 段7:收尾大字 + 完整圆环定格 ----------
  const v7Opacity = interpolate(frame, [V7_S + 20, V7_S + 50], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------- 字幕 ----------
  const activeSub = SUBTITLES.find((s) => frame >= s.start && frame < s.end);
  const subOpacity = activeSub
    ? interpolate(frame, [activeSub.start, activeSub.start + 6, activeSub.end - 6, activeSub.end], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: BG_COLOR }}>
      {/* ============ SVG 圆环层 ============ */}
      <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} style={{ position: "absolute", top: 0, left: 0 }}>
        <defs>
          {BRANCHES.map((b) => (
            <clipPath key={`clip-${b.zodiac}`} id={`clip-${b.zodiac}`}>
              <circle cx={0} cy={0} r={L.AVATAR_SIZE / 2} />
            </clipPath>
          ))}
        </defs>
        {/* 圆环底:段3 淡入 */}
        <circle
          cx={cx}
          cy={cy}
          r={L.RING_RADIUS}
          fill="none"
          stroke={TEXT_LIGHT}
          strokeWidth={1.5}
          strokeDasharray="4 6"
          opacity={interpolate(frame, [V3_S + 10, V3_S + 40], [0, 0.35], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })}
        />
        {/* 十二节点 */}
        {BRANCHES.map((b, i) => (
          <BranchNode
            key={b.name}
            branch={b}
            x={positions[i].x}
            y={positions[i].y}
            opacity={getNodeOpacity(i) * (i === 1 || i === 7 ? 1 : dimOthers)}
            scale={getNodeScale(i)}
            glow={getNodeGlow(i)}
            avatarSize={L.AVATAR_SIZE}
            nodeRadius={L.NODE_RADIUS}
            clipId={`clip-${b.zodiac}`}
          />
        ))}
      </svg>

      {/* ============ 段1 标题 ============ */}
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

      {/* ============ 段2 中央大字 ============ */}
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
        <div style={{ fontSize: L.centerFontSize, fontWeight: 700, color: GOLD, letterSpacing: 8 }}>
          天乙贵人
        </div>
        <div style={{ marginTop: 24, fontSize: L.hintFontSize, fontWeight: 500, color: TEXT_DARK, letterSpacing: 4 }}>
          ＝ 点拨相助的机缘
        </div>
      </div>

      {/* ============ 段3 口诀面板 ============ */}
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
            border: `1px solid rgba(184,134,11,0.35)`,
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
                transition: "none",
              }}
            >
              {r.text}
            </div>
          ))}
        </div>
      </div>

      {/* ============ 段4 查法区分注释卡 ============ */}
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
            border: `1px solid rgba(184,134,11,0.4)`,
          }}
        >
          <div style={{ fontSize: L.noteFontSize, fontWeight: 800, color: TEXT_DARK, letterSpacing: 6, marginBottom: 14, textAlign: "center" }}>
            查法区分
          </div>
          <div style={{ fontSize: L.noteFontSize * 0.8, color: "#2E7D32", fontWeight: 600 }}>
            ✅ 子平法：看出生当日日干
          </div>
          <div style={{ fontSize: L.noteFontSize * 0.8, color: "#C62828", fontWeight: 600, marginTop: 8 }}>
            ⚠️ 民间流传：看出生年干
          </div>
        </div>
      </div>

      {/* ============ 段4 示例文字卡 ============ */}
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
            border: `1px solid rgba(184,134,11,0.4)`,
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

      {/* ============ 段5 提示 ============ */}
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

      {/* ============ 段6 提示 ============ */}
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

      {/* ============ 段7 收尾大字 ============ */}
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
        <div style={{ fontSize: L.titleFontSize * 0.85, fontWeight: 700, color: TEXT_DARK, letterSpacing: 8 }}>
          水不润无根草
        </div>
        <div style={{ marginTop: 20, fontSize: L.titleFontSize * 0.85, fontWeight: 700, color: GOLD, letterSpacing: 8 }}>
          天不助无福人
        </div>
      </div>

      {/* ============ 旁白字幕 ============ */}
      {showSubtitle && activeSub && (
        <div
          style={{
            position: "absolute",
            top: L.subtitleTop,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: subOpacity,
            pointerEvents: "none",
          }}
        >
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

      {/* ============ 配音 ============ */}
      {includeAudio && <Audio src={staticFile("guiren.mp3")} />}
    </AbsoluteFill>
  );
};

export const guirenDurationInFrames = TOTAL_FRAMES;
