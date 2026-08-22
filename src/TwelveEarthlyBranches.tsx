import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
  Solid,
} from "remotion";

// ============== 基础常量(沿用五行生克系列) ==============
const BG_COLOR = "#F8F5EE"; // 浅米白背景
const TEXT_DARK = "#2A2A2A"; // 主文字色
const TEXT_LIGHT = "#7A7A7A"; // 副文字色

// 五行配色(与五行生克演示完全一致)
const COLORS: Record<string, string> = {
  木: "#4CAF50", // 青绿
  火: "#F44336", // 朱红
  土: "#CD853F", // 棕黄
  金: "#FFD700", // 金白
  水: "#2196F3", // 玄蓝
};

// ============== 十二地支数据 ==============
// 顺时针排布,子从正上(数学 90°)开始,每 30° 一个
// angleDeg[i] = 90 - i * 30 (数学坐标系:0° 正右,逆时针正向;SVG 用 -sin 转 y 向下)
interface BranchInfo {
  name: string; // 地支汉字
  wuxing: "木" | "火" | "土" | "金" | "水";
  angleDeg: number;
  hour: string; // 对应时辰(现代时间)
  month: string; // 对应农历月份
  zodiac: string; // 对应生肖
}

const BRANCHES: BranchInfo[] = [
  {
    name: "子",
    wuxing: "水",
    angleDeg: 90,
    hour: "23–1时",
    month: "冬月",
    zodiac: "鼠",
  },
  {
    name: "丑",
    wuxing: "土",
    angleDeg: 60,
    hour: "1–3时",
    month: "腊月",
    zodiac: "牛",
  },
  {
    name: "寅",
    wuxing: "木",
    angleDeg: 30,
    hour: "3–5时",
    month: "正月",
    zodiac: "虎",
  },
  {
    name: "卯",
    wuxing: "木",
    angleDeg: 0,
    hour: "5–7时",
    month: "二月",
    zodiac: "兔",
  },
  {
    name: "辰",
    wuxing: "土",
    angleDeg: -30,
    hour: "7–9时",
    month: "三月",
    zodiac: "龙",
  },
  {
    name: "巳",
    wuxing: "火",
    angleDeg: -60,
    hour: "9–11时",
    month: "四月",
    zodiac: "蛇",
  },
  {
    name: "午",
    wuxing: "火",
    angleDeg: -90,
    hour: "11–13时",
    month: "五月",
    zodiac: "马",
  },
  {
    name: "未",
    wuxing: "土",
    angleDeg: -120,
    hour: "13–15时",
    month: "六月",
    zodiac: "羊",
  },
  {
    name: "申",
    wuxing: "金",
    angleDeg: -150,
    hour: "15–17时",
    month: "七月",
    zodiac: "猴",
  },
  {
    name: "酉",
    wuxing: "金",
    angleDeg: 180,
    hour: "17–19时",
    month: "八月",
    zodiac: "鸡",
  },
  {
    name: "戌",
    wuxing: "土",
    angleDeg: 150,
    hour: "19–21时",
    month: "九月",
    zodiac: "狗",
  },
  {
    name: "亥",
    wuxing: "水",
    angleDeg: 120,
    hour: "21–23时",
    month: "十月",
    zodiac: "猪",
  },
];

// 五行分组(段3 高亮用),顺序与配音讲解一致:木→火→金→水→土
// 土有4个节点(辰戌丑未),其余各2个
const WUXING_GROUPS: {
  name: "木" | "火" | "土" | "金" | "水";
  indices: number[];
}[] = [
  { name: "木", indices: [2, 3] }, // 寅卯
  { name: "火", indices: [5, 6] }, // 巳午
  { name: "金", indices: [8, 9] }, // 申酉
  { name: "水", indices: [11, 0] }, // 亥子
  { name: "土", indices: [4, 10, 1, 7] }, // 辰戌丑未
];

// ============== 布局字典(横竖屏自适应,与五行生克同架构) ==============
interface LayoutParams {
  RING_RADIUS: number; // 圆环半径
  NODE_RADIUS: number; // 节点半径
  cyOffset: number;
  titleYEnd: number;
  subtitleTop: number;
  footerBottom: number;
  stageTop: number;
  stageLeft: number;
  titleFontSize: number;
  subTitleFontSize: number;
  subtitleFontSize: number;
  footerFontSize: number;
  footerSubFontSize: number;
  stageFontSize: number;
  annotationFontSize: number;
  titleLetterSpacing: number;
  subTitleLetterSpacing: number;
  subtitleLetterSpacing: number;
  footerLetterSpacing: number;
}
const LAYOUT_LANDSCAPE: LayoutParams = {
  RING_RADIUS: 320,
  NODE_RADIUS: 44,
  cyOffset: 60,
  titleYEnd: -440,
  subtitleTop: 170,
  footerBottom: 80,
  stageTop: 60,
  stageLeft: 80,
  titleFontSize: 96,
  subTitleFontSize: 28,
  subtitleFontSize: 28,
  footerFontSize: 26,
  footerSubFontSize: 18,
  stageFontSize: 22,
  annotationFontSize: 16,
  titleLetterSpacing: 12,
  subTitleLetterSpacing: 6,
  subtitleLetterSpacing: 4,
  footerLetterSpacing: 16,
};
const LAYOUT_PORTRAIT: LayoutParams = {
  RING_RADIUS: 380, // 竖屏节点更密,半径收小,避免高亮放大后重叠
  NODE_RADIUS: 36,
  cyOffset: 180, // 整体略上移,底部给 footer 留空间
  titleYEnd: -700,
  subtitleTop: 260, // 字幕卡片下移,避开 V2 后仍残留的标题
  footerBottom: 140,
  stageTop: 80,
  stageLeft: 60,
  titleFontSize: 108,
  subTitleFontSize: 36,
  subtitleFontSize: 38,
  footerFontSize: 42,
  footerSubFontSize: 30,
  stageFontSize: 32,
  annotationFontSize: 22, // 标注略收,自转段更紧凑,不易重叠
  titleLetterSpacing: 12,
  subTitleLetterSpacing: 6,
  subtitleLetterSpacing: 4,
  footerLetterSpacing: 16,
};

// ============== 时序(1020帧 / 30fps / 34s,按 public/十二地支.mp3 实测配音对齐) ==============
// 配音段落(秒) ← ffmpeg silencedetect 实测静音边界(-45dB, d=0.12):
//   句1 [0.29 - 3.10s]   十二生肖背后,藏着一套古老计时体系。
//   句2 [3.97 - 10.65s]  这套符号便是十二地支:子、丑、寅、卯、辰、巳、午、未、申、酉、戌、亥。
//   句3 [11.18 - 21.86s] 地支区分五行,跟随四季轮转循环。寅卯属木、巳午属火、申酉属金、亥子属水、辰戌丑未属土。
//   句4 [22.76 - 28.28s] 十二地支对应十二月、十二时辰与十二生肖,也是古人观察天地变化的基础模型。
//   句5 [29.16 - 32.39s] 天干区分万物特质,地支标定时空流转。
// 音频尾部 32.71s,总时长取 34s(留 1.3s 收尾),共 1020 帧。
const sec = (s: number) => Math.round(s * 30);
const V1_S = 0; // 0s 标题淡入
const V1_E = sec(3.1); // 3.10s 句1结束
const V2_S = sec(3.97); // 3.97s 句2开始(节点淡入)
const V2_E = sec(10.65); // 10.65s 句2结束
const V3_S = sec(11.18); // 11.18s 句3开始(五行高亮)
const V3_E = sec(21.86); // 21.86s 句3结束
const V4_S = sec(22.76); // 22.76s 句4开始(自转+标注)
const V4_E = sec(28.28); // 28.28s 句4结束
const V5_S = sec(29.16); // 29.16s 句5开始(收尾定格)
const V5_E = 1020; // 34s 总时长

// 12 节点出现时刻:配音逐个念到"子丑寅卯辰巳午未申酉戌亥"的实测起点(秒)
const NODE_STARTS = [
  sec(5.64),
  sec(6.16),
  sec(6.68),
  sec(7.2),
  sec(7.72),
  sec(8.24), // 子 丑 寅 卯 辰 巳
  sec(8.38),
  sec(8.83),
  sec(9.29),
  sec(9.74),
  sec(10.19),
  sec(10.65), // 午 未 申 酉 戌 亥
];

// 五行分组高亮起点:配音念到"寅卯属木 / 巳午属火 / 申酉属金 / 亥子属水 / 辰戌丑未属土"的实测起点(秒)
// 注意:配音顺序是 木→火→金→水→土,与 WUXING_GROUPS 声明顺序一致
const GROUP_STARTS = [
  sec(14.61),
  sec(15.97),
  sec(16.93),
  sec(18.28),
  sec(19.91),
];

// ============== 字幕(按配音实测时间对齐) ==============
interface Subtitle {
  start: number;
  end: number;
  text: string;
}
const SUBTITLES: Subtitle[] = [
  {
    start: sec(0.29),
    end: sec(3.1),
    text: "十二生肖背后,藏着一套古老计时体系。",
  },
  {
    start: sec(3.97),
    end: sec(10.65),
    text: "这套符号便是十二地支:子、丑、寅、卯、辰、巳、午、未、申、酉、戌、亥。",
  },
  {
    start: sec(11.18),
    end: sec(21.86),
    text: "地支区分五行,跟随四季轮转循环。寅卯属木、巳午属火、申酉属金、亥子属水、辰戌丑未属土。",
  },
  {
    start: sec(22.76),
    end: sec(28.28),
    text: "十二地支对应十二月、十二时辰与十二生肖,也是古人观察天地变化的基础模型。",
  },
  { start: sec(29.16), end: V5_E, text: "天干区分万物特质,地支标定时空流转。" },
];

// ============== 工具:圆环顶点坐标 ==============
function getBranchPosition(
  i: number,
  cx: number,
  cy: number,
  radius: number,
): { x: number; y: number } {
  const b = BRANCHES[i];
  const rad = (b.angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy - radius * Math.sin(rad), // SVG y 向下,取负
  };
}

// ============== 子组件:地支节点 ==============
interface NodeProps {
  branch: BranchInfo;
  x: number;
  y: number;
  opacity: number;
  scale: number;
  glow: number; // 0~1 高亮发光强度
  nodeRadius: number;
}
const BranchNode: React.FC<NodeProps> = ({
  branch,
  x,
  y,
  opacity,
  scale,
  glow,
  nodeRadius,
}) => {
  const color = COLORS[branch.wuxing];
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      opacity={opacity}
      style={{ transformOrigin: "center" }}
    >
      {/* 高亮发光外环(段3 高亮时显示) */}
      {glow > 0 && (
        <circle
          cx={0}
          cy={0}
          r={nodeRadius + 4 + glow * 6}
          fill="none"
          stroke={color}
          strokeWidth={2 + glow * 3}
          opacity={0.25 + glow * 0.35}
        />
      )}
      {/* 外圈淡环 */}
      <circle
        cx={0}
        cy={0}
        r={nodeRadius + 8}
        fill="none"
        stroke={color}
        strokeWidth={1}
        opacity={0.3}
      />
      {/* 主圆 */}
      <circle cx={0} cy={0} r={nodeRadius} fill={color} opacity={0.92} />
      {/* 描边 */}
      <circle
        cx={0}
        cy={0}
        r={nodeRadius}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2}
      />
      {/* 汉字 */}
      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={Math.round(nodeRadius * 1.2)}
        fontFamily="'Source Han Sans CN', 'Microsoft YaHei', sans-serif"
        fontWeight={600}
        fill="#FFFFFF"
      >
        {branch.name}
      </text>
    </g>
  );
};

// ============== 子组件:标注层(时辰/月份/生肖) ==============
interface AnnotationProps {
  x: number;
  y: number;
  branch: BranchInfo;
  opacity: number;
  counterRotation: number; // 反向旋转角(度),保持文字正立
  fontSize: number;
}
const AnnotationLabel: React.FC<AnnotationProps> = ({
  x,
  y,
  branch,
  opacity,
  counterRotation,
  fontSize,
}) => {
  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${counterRotation})`}
      opacity={opacity}
    >
      {/* 半透明底块,提升在节点/连线上的可读性 */}
      <circle cx={0} cy={0} r={fontSize * 1.8} fill="#FFFBF5" opacity={0.85} />
      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontFamily="'Source Han Sans CN', 'Microsoft YaHei', sans-serif"
        fontWeight={500}
        fill={TEXT_DARK}
      >
        {`${branch.hour} · ${branch.month} · `}
        <tspan fill={COLORS[branch.wuxing]} fontWeight={700}>
          {branch.zodiac}
        </tspan>
      </text>
    </g>
  );
};

// ============== 子组件:五行属性注释(挂在节点内侧) ==============
interface WuxingLabelProps {
  x: number;
  y: number;
  wuxing: "木" | "火" | "土" | "金" | "水";
  opacity: number;
  counterRotation: number; // 反向旋转角(度),保持文字正立
  fontSize: number;
}
const WuxingLabel: React.FC<WuxingLabelProps> = ({
  x,
  y,
  wuxing,
  opacity,
  counterRotation,
  fontSize,
}) => {
  const color = COLORS[wuxing];
  return (
    <g
      transform={`translate(${x}, ${y}) rotate(${counterRotation})`}
      opacity={opacity}
    >
      {/* 白底圆片,提升可读性 */}
      <circle cx={0} cy={0} r={fontSize * 1.05} fill="#FFFFFF" opacity={0.92} />
      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={fontSize}
        fontFamily="'Source Han Sans CN', 'Microsoft YaHei', sans-serif"
        fontWeight={700}
        fill={color}
      >
        {wuxing}
      </text>
    </g>
  );
};

// ============== 主组件 ==============
export const TwelveEarthlyBranches: React.FC<{
  showSubtitle?: boolean;
  includeAudio?: boolean;
}> = ({ showSubtitle = false, includeAudio = true }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  // ---------- 横竖屏自适应 ----------
  const L = width >= height ? LAYOUT_LANDSCAPE : LAYOUT_PORTRAIT;

  const cx = width / 2;
  const cy = height / 2 + L.cyOffset;

  // ---------- 节点位置预计算 ----------
  const positions = BRANCHES.map((_, i) =>
    getBranchPosition(i, cx, cy, L.RING_RADIUS),
  );

  // ---------- V1: 标题淡入 ----------
  const titleOpacity = interpolate(frame, [0, 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleScale = interpolate(frame, [0, 24], [0.92, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // V2 开始标题上移缩小(让出圆环空间)
  const titleY = interpolate(frame, [V1_E - 5, V1_E + 20], [0, L.titleYEnd], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleMoveScale = interpolate(frame, [V1_E - 5, V1_E + 20], [1, 0.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleMoveOpacity = interpolate(
    frame,
    [V1_E - 5, V1_E + 20, V2_S, V2_S + 15],
    [1, 0.75, 0.75, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const titleShow = frame < V5_S; // 收尾段标题隐藏(让收尾小字独占)

  // ---------- V2: 12 节点顺时针淡入 ----------
  // 起点 = 配音逐个念到"子丑寅卯辰巳午未申酉戌亥"的实测时刻(NODE_STARTS)
  const nodeFadeDur = 15; // 0.5s 淡入
  const getNodeOpacity = (i: number) => {
    const start = NODE_STARTS[i];
    return interpolate(frame, [start, start + nodeFadeDur], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };
  const getNodeBaseScale = (i: number) => {
    const start = NODE_STARTS[i];
    return interpolate(frame, [start, start + nodeFadeDur], [0.5, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };

  // ---------- V3: 五行分组归属(原地闪烁 + 属性注释) ----------
  // 起点 = 配音念到"寅卯属木 / 巳午属火 / 申酉属金 / 亥子属水 / 辰戌丑未属土"的实测时刻(GROUP_STARTS)
  // 每组:节点不放大/不位移,只发光环"闪 3 下",随后该组节点旁淡入五行属性注释并保持
  const FLASH_ON = 8; // 每下亮 8 帧
  const FLASH_OFF = 6; // 灭 6 帧
  const FLASH_COUNT = 3; // 闪 3 下
  const FLASH_TOTAL = FLASH_COUNT * (FLASH_ON + FLASH_OFF); // 42 帧 ≈ 1.4s
  const getGroupFlash = (g: number) => {
    const start = GROUP_STARTS[g];
    const t = frame - start;
    if (t < 0 || t >= FLASH_TOTAL) return 0;
    const period = FLASH_ON + FLASH_OFF;
    const phase = t % period;
    if (phase >= FLASH_ON) return 0; // 灭段
    return Math.min(1, phase / 2); // 亮段 2 帧内达到全亮
  };
  // 属性注释:最后一闪亮起时淡入,之后一直保持(形成五行分区)
  const getWuxingLabelOpacity = (g: number) => {
    const start = GROUP_STARTS[g];
    const labelStart = start + FLASH_TOTAL - FLASH_ON - 2;
    return interpolate(frame, [labelStart, labelStart + 12], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };

  // 节点 i 属于哪个组(0-4),-1 表示未找到(不会发生)
  const groupOf = (i: number): number => {
    for (let g = 0; g < WUXING_GROUPS.length; g++) {
      if (WUXING_GROUPS[g].indices.includes(i)) return g;
    }
    return -1;
  };

  // 节点最终状态:保持淡入后的原始大小,不放大不位移(用户要求)
  const getNodeFinalScale = (i: number) => getNodeBaseScale(i);
  // 发光 = 本组闪烁强度
  const getNodeGlow = (i: number) => getGroupFlash(groupOf(i));

  // ---------- V4: 圆环自转 + 标注浮现 ----------
  // 240 帧转 120°(每帧 0.5°),V5 停止
  const rotAngle = interpolate(frame, [V4_S, V4_E], [0, 120], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const annotationOpacity = interpolate(frame, [V4_S, V4_S + 30], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------- V5: 收尾 ----------
  const footerOpacity = interpolate(frame, [V5_S + 15, V5_S + 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 整体微淡出(最后 30 帧 1→0.96)
  const globalOpacity = interpolate(frame, [V5_E - 30, V5_E], [1, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // ---------- 阶段标识(左上角) ----------
  const getStageText = () => {
    if (frame < V2_S) return "壹 · 开篇";
    if (frame < V3_S) return "贰 · 列支";
    if (frame < V4_S) return "叁 · 归类";
    if (frame < V5_S) return "肆 · 对应";
    return "伍 · 收束";
  };

  // ---------- 字幕 ----------
  const activeSub = SUBTITLES.find((s) => frame >= s.start && frame < s.end);
  const subtitleOpacity = activeSub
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

  return (
    <>
      <AbsoluteFill
        style={{ backgroundColor: BG_COLOR, opacity: globalOpacity }}
      >
        {/* ============ SVG 圆环层(节点+连接+标注,整体可旋转) ============ */}
        <svg
          viewBox={`0 0 ${width} ${height}`}
          width={width}
          height={height}
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          <g transform={`rotate(${rotAngle} ${cx} ${cy})`}>
            {/* 圆环底(淡虚线,表示十二支循环) */}
            <circle
              cx={cx}
              cy={cy}
              r={L.RING_RADIUS}
              fill="none"
              stroke={TEXT_LIGHT}
              strokeWidth={1}
              strokeDasharray="4 6"
              opacity={interpolate(frame, [V2_S, V2_S + 30], [0, 0.35], {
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
                opacity={getNodeOpacity(i)}
                scale={getNodeFinalScale(i)}
                glow={getNodeGlow(i)}
                nodeRadius={L.NODE_RADIUS}
              />
            ))}

            {/* 五行属性注释层(段3 闪烁后淡入,挂在节点内侧,与外侧时辰标注不冲突) */}
            {BRANCHES.map((b, i) => {
              const g = groupOf(i);
              const dx = positions[i].x - cx;
              const dy = positions[i].y - cy;
              const len = Math.sqrt(dx * dx + dy * dy) || 1;
              // 向内偏移:节点半径 + 注释圆半径 + 留白
              const innerDist =
                L.NODE_RADIUS + Math.round(L.NODE_RADIUS * 0.8) * 1.05 + 6;
              const wx = positions[i].x - (dx / len) * innerDist;
              const wy = positions[i].y - (dy / len) * innerDist;
              return (
                <WuxingLabel
                  key={`wx-${b.name}`}
                  x={wx}
                  y={wy}
                  wuxing={b.wuxing}
                  opacity={getWuxingLabelOpacity(g)}
                  counterRotation={-rotAngle}
                  fontSize={Math.round(L.NODE_RADIUS * 0.8)}
                />
              );
            })}

            {/* 标注层(时辰/月份/生肖) —— 跟随圆环旋转,文字反向旋转保持正立 */}
            {BRANCHES.map((b, i) => {
              const dx = positions[i].x - cx;
              const dy = positions[i].y - cy;
              const len = Math.sqrt(dx * dx + dy * dy) || 1;
              const labelDist = L.NODE_RADIUS + (width >= height ? 38 : 70);
              const lx = positions[i].x + (dx / len) * labelDist;
              const ly = positions[i].y + (dy / len) * labelDist;
              return (
                <AnnotationLabel
                  key={`ann-${b.name}`}
                  x={lx}
                  y={ly}
                  branch={b}
                  opacity={annotationOpacity}
                  counterRotation={-rotAngle}
                  fontSize={L.annotationFontSize}
                />
              );
            })}
          </g>
        </svg>
        {/* ============ 标题层 ============ */}
        {titleShow && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: `translate(-50%, calc(-50% + ${titleY}px)) scale(${titleScale * titleMoveScale})`,
              opacity: titleOpacity * titleMoveOpacity,
              textAlign: "center",
              width: "85%",
            }}
          >
            <div
              style={{
                fontSize: L.titleFontSize,
                fontWeight: 700,
                color: TEXT_DARK,
                letterSpacing: L.titleLetterSpacing,
                marginBottom: 28,
              }}
            >
              周易基础·十二地支
            </div>
            <div
              style={{
                fontSize: L.subTitleFontSize,
                fontWeight: 400,
                color: TEXT_LIGHT,
                letterSpacing: L.subTitleLetterSpacing,
              }}
            >
              十二支·十二月·十二时辰·十二生肖
            </div>
          </div>
        )}
        {/* ============ 阶段标识(左上角) ============ */}
        <div
          style={{
            position: "absolute",
            top: L.stageTop,
            left: L.stageLeft,
            fontSize: L.stageFontSize,
            color: TEXT_LIGHT,
            letterSpacing: 4,
            opacity: 0.7,
          }}
        >
          {getStageText()}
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
              opacity: subtitleOpacity,
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                display: "inline-block",
                fontSize: L.subtitleFontSize,
                fontWeight: 500,
                color: TEXT_DARK,
                letterSpacing: L.subtitleLetterSpacing,
                padding: "12px 36px",
                background: "rgba(255,255,255,0.82)",
                borderTop: "1px solid rgba(0,0,0,0.08)",
                borderBottom: "1px solid rgba(0,0,0,0.08)",
                maxWidth: "85%",
              }}
            >
              {activeSub.text}
            </div>
          </div>
        )}
        {/* ============ 底部收尾小字(V5) ============ */}
        <div
          style={{
            position: "absolute",
            bottom: L.footerBottom,
            left: 0,
            right: 0,
            textAlign: "center",
            opacity: footerOpacity,
          }}
        >
          <div
            style={{
              fontSize: L.footerFontSize,
              color: TEXT_DARK,
              letterSpacing: L.footerLetterSpacing,
              fontWeight: 500,
            }}
          >
            天干定质 · 地支定时
          </div>
          <div
            style={{
              fontSize: L.footerSubFontSize,
              color: TEXT_LIGHT,
              letterSpacing: 8,
              marginTop: 12,
            }}
          >
            时空流转 万象归宗
          </div>
        </div>
        {/* ============ 旁白音频(public/十二地支.mp3) ============ */}
        {includeAudio && <Audio src={staticFile("十二地支.mp3")} />}
      </AbsoluteFill>
      <Solid
        width={1080}
        height={1920}
        color="gray"
        style={{
          position: "absolute",
        }}
      />
    </>
  );
};
