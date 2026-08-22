import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  Easing,
  staticFile,
} from "remotion";

// ============== 基础常量 ==============
const BG_COLOR = "#F8F5EE"; // 浅米白背景
const TEXT_DARK = "#2A2A2A"; // 主文字色
const TEXT_LIGHT = "#7A7A7A"; // 副文字色

// 五行数据(按正五边形顶点顺序排列,顶点在上)
// 木=上 / 火=右上 / 土=右下 / 金=左下 / 水=左上
type Element = "木" | "火" | "土" | "金" | "水";
interface ElementInfo {
  name: Element;
  color: string;
  angleDeg: number; // 在五边形中的角度(0° 为正右,逆时针正向)
}

const ELEMENTS: ElementInfo[] = [
  { name: "木", color: "#4CAF50", angleDeg: 90 }, // 上
  { name: "火", color: "#F44336", angleDeg: 18 }, // 右上
  { name: "土", color: "#CD853F", angleDeg: -54 }, // 右下
  { name: "金", color: "#FFD700", angleDeg: -126 }, // 左下
  { name: "水", color: "#2196F3", angleDeg: 162 }, // 左上
];

// 相生顺序(实线):木→火→土→金→水→木
const SHENG_PAIRS: [number, number][] = [
  [0, 1], // 木生火
  [1, 2], // 火生土
  [2, 3], // 土生金
  [3, 4], // 金生水
  [4, 0], // 水生木
];
const SHENG_LABELS = ["木生火", "火生土", "土生金", "金生水", "水生木"];

// 相克顺序(虚线):木→土→水→火→金→木
const KE_PAIRS: [number, number][] = [
  [0, 2], // 木克土
  [2, 4], // 土克水
  [4, 1], // 水克火
  [1, 3], // 火克金
  [3, 0], // 金克木
];
const KE_LABELS = ["木克土", "土克水", "水克火", "火克金", "金克木"];

// ============== 布局参数(横屏/竖屏自适应) ==============
// 横屏 1920x1080 与竖屏 1080x1920 共用一套组件,几何/位置常量按比例切换
// 竖屏为 9:16 抖音/视频号/小红书适配
interface LayoutParams {
  PENTAGON_RADIUS: number;
  NODE_RADIUS: number;
  cyOffset: number;        // 五行图中心相对画面垂直中心的向下偏移
  titleYEnd: number;       // 标题动画终点 translateY (负值,向上飞)
  subtitleTop: number;     // 字幕条顶部位置
  footerBottom: number;    // 底部小字底部位置
  stageTop: number;        // 左上角阶段标识顶部
  stageLeft: number;       // 左上角阶段标识左边
  titleFontSize: number;   // 主标题字号
  subTitleFontSize: number;// 副标题字号
  subtitleFontSize: number;// 旁白字幕字号
  footerFontSize: number;  // 底部大字字号
  footerSubFontSize: number; // 底部小字字号
  stageFontSize: number;   // 阶段标识字号
  titleLetterSpacing: number;
  subTitleLetterSpacing: number;
  subtitleLetterSpacing: number;
  footerLetterSpacing: number;
}
const LAYOUT_LANDSCAPE: LayoutParams = {
  PENTAGON_RADIUS: 300,
  NODE_RADIUS: 58,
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
  titleLetterSpacing: 12,
  subTitleLetterSpacing: 6,
  subtitleLetterSpacing: 4,
  footerLetterSpacing: 16,
};
const LAYOUT_PORTRAIT: LayoutParams = {
  PENTAGON_RADIUS: 330,
  NODE_RADIUS: 66,
  cyOffset: 200,          // 竖屏标题动画要飞更高,五行图再往下挪一点
  titleYEnd: -760,        // 竖屏 cy 更大(960+200=1160),飞到 400 左右才到顶部附近
  subtitleTop: 220,       // 标题缩小后,字幕再往下
  footerBottom: 160,      // 竖屏底部留白大
  stageTop: 80,
  stageLeft: 60,           // 竖屏宽度小,左边距略收
  titleFontSize: 112,     // 竖屏宽度 1080,112px 主标题"五行生克演示"视觉占比更协调
  subTitleFontSize: 38,
  subtitleFontSize: 40,
  footerFontSize: 42,
  footerSubFontSize: 30,
  stageFontSize: 32,
  titleLetterSpacing: 12,
  subTitleLetterSpacing: 6,
  subtitleLetterSpacing: 4,
  footerLetterSpacing: 16,
};

// ============== 工具:五边形顶点坐标 ==============
function getElementPosition(
  index: number,
  centerX: number,
  centerY: number,
  radius: number
): { x: number; y: number } {
  const el = ELEMENTS[index];
  const rad = (el.angleDeg * Math.PI) / 180;
  // 数学坐标系:y 向上,但 SVG y 向下,所以这里用 -sin
  return {
    x: centerX + radius * Math.cos(rad),
    y: centerY - radius * Math.sin(rad),
  };
}

// ============== 子组件:单个五行圆节点 ==============
interface NodeProps {
  element: ElementInfo;
  x: number;
  y: number;
  opacity: number;
  scale: number;
  nodeRadius: number;
}
const WuXingNode: React.FC<NodeProps> = ({ element, x, y, opacity, scale, nodeRadius }) => {
  return (
    <g
      transform={`translate(${x}, ${y}) scale(${scale})`}
      opacity={opacity}
      style={{ transformOrigin: "center" }}
    >
      {/* 外圈淡环 */}
      <circle
        cx={0}
        cy={0}
        r={nodeRadius + 8}
        fill="none"
        stroke={element.color}
        strokeWidth={1}
        opacity={0.3}
      />
      {/* 主圆 */}
      <circle cx={0} cy={0} r={nodeRadius} fill={element.color} opacity={0.92} />
      {/* 描边 */}
      <circle
        cx={0}
        cy={0}
        r={nodeRadius}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={2}
      />
      {/* 汉字 —— 字号随 nodeRadius 缩放 */}
      <text
        x={0}
        y={0}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={Math.round(nodeRadius * 1.22)} // 横屏 58 → 71,竖屏 66 → 80
        fontFamily="'Source Han Sans CN', 'Source Han Sans SC', 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif"
        fontWeight={600}
        fill="#FFFFFF"
      >
        {element.name}
      </text>
    </g>
  );
};

// ============== 子组件:箭头(单条,支持实线/虚线) ==============
interface ArrowProps {
  from: { x: number; y: number };
  to: { x: number; y: number };
  color: string;
  dashed: boolean; // true=相克虚线, false=相生实线
  drawProgress: number; // 0~1,绘制生长进度
  label?: string;
  labelOpacity?: number;
  nodeRadius: number;
}
const Arrow: React.FC<ArrowProps> = ({
  from,
  to,
  color,
  dashed,
  drawProgress,
  label,
  labelOpacity = 0,
  nodeRadius,
}) => {
  // 箭头实际起止:从节点边缘开始,避免被圆形遮挡
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const ux = dx / dist;
  const uy = dy / dist;
  const startOffset = nodeRadius + 6;
  const endOffset = nodeRadius + 12; // 给箭头留位置
  const sx = from.x + ux * startOffset;
  const sy = from.y + uy * startOffset;
  const exFull = to.x - ux * endOffset;
  const eyFull = to.y - uy * endOffset;
  // 按 drawProgress 截取终点
  const ex = sx + (exFull - sx) * drawProgress;
  const ey = sy + (eyFull - sy) * drawProgress;

  // 箭头方向角度
  const angle = Math.atan2(ey - sy, ex - sx);
  const arrowSize = Math.round(nodeRadius * 0.25); // 横屏 58 → 15,竖屏 66 → 17
  const ax1 = ex - arrowSize * Math.cos(angle - Math.PI / 6);
  const ay1 = ey - arrowSize * Math.sin(angle - Math.PI / 6);
  const ax2 = ex - arrowSize * Math.cos(angle + Math.PI / 6);
  const ay2 = ey - arrowSize * Math.sin(angle + Math.PI / 6);

  // 标签位置(箭头中点)
  const midX = (sx + exFull) / 2;
  const midY = (sy + eyFull) / 2;
  // 标签向外偏移一点(远离中心)
  const cx = (from.x + to.x) / 2;
  const cy = (from.y + to.y) / 2;
  const ox = midX - cx;
  const oy = midY - cy;
  const ol = Math.sqrt(ox * ox + oy * oy) || 1;
  const labelOut = Math.round(nodeRadius * 0.42); // 横屏 58 → 24,竖屏 66 → 28
  const labelX = midX + (ox / ol) * labelOut;
  const labelY = midY + (oy / ol) * labelOut;

  // 标签尺寸随半径缩放
  const labelPadW = Math.round(nodeRadius * 0.82); // 横屏 58 → 48,竖屏 66 → 54
  const labelPadH = Math.round(nodeRadius * 0.55); // 横屏 58 → 32,竖屏 66 → 36
  const labelFontSize = Math.round(nodeRadius * 0.42); // 横屏 58 → 24,竖屏 66 → 28

  return (
    <g>
      {/* 主线 */}
      <line
        x1={sx}
        y1={sy}
        x2={ex}
        y2={ey}
        stroke={color}
        strokeWidth={dashed ? 2.5 : 3}
        strokeLinecap="round"
        strokeDasharray={dashed ? "10 6" : undefined}
        // 虚线动画:让 dash offset 跟随 drawProgress,实现"流动"感(只在绘制完成后做)
      />
      {/* 箭头头部(绘制完成时显示) */}
      {drawProgress > 0.95 && (
        <polygon
          points={`${ex},${ey} ${ax1},${ay1} ${ax2},${ay2}`}
          fill={color}
        />
      )}
      {/* 标签 */}
      {label && labelOpacity > 0 && (
        <g opacity={labelOpacity}>
          {/* 标签底 */}
          <rect
            x={labelX - labelPadW}
            y={labelY - labelPadH}
            width={labelPadW * 2}
            height={labelPadH * 2}
            rx={4}
            fill="#FFFFFF"
            stroke={color}
            strokeWidth={1}
            opacity={0.96}
          />
          <text
            x={labelX}
            y={labelY}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={labelFontSize}
            fontFamily="'Source Han Sans CN', 'Microsoft YaHei', sans-serif"
            fontWeight={500}
            fill={color}
          >
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

// ============== 主组件 ==============
// showSubtitle: 是否在画面上显示字幕(预览用 true,渲染给剪映的无字幕版用 false)
// includeAudio: 是否在导出视频中混入 wuxin.mp3 旁白(预览用 true,给剪映用的画面素材设 false,避免双音轨)
export const MyComposition: React.FC<{ showSubtitle?: boolean; includeAudio?: boolean }> = ({
  showSubtitle = false,
  includeAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames, fps } = useVideoConfig();

  // ---------- 横屏/竖屏自适应布局 ----------
  // 横屏(16:9) or 竖屏(9:16)按宽高比自动切换,动画逻辑/时序完全不动
  const L = width >= height ? LAYOUT_LANDSCAPE : LAYOUT_PORTRAIT;

  const cx = width / 2;
  const cy = height / 2 + L.cyOffset;

  // ---------- 分镜时序(按 wuxin.mp3 实际配音时间触发) ----------
  // 配音段(秒) → 帧(30fps),由 ffmpeg silencedetect 实测静音边界得到
  //   段1 [0.32 - 2.94s]  看懂五行,就读懂了世间平衡之道。
  //   段2 [3.30 - 8.88s]  古人以木、火、土、金、水,概括天地万物的五种基本属性。
  //   段3 [9.27 - 16.05s] 五行相生,循环滋养。木生火,火生土,土生金,金生水,水生木,生生不息。
  //   段4 [17.27 - 23.80s] 五行相克,相互制衡。木克土,土克水,水克火,火克金,金克木,维持平衡。
  //   段5 [25.33 - 30.00s] 相生为助,相克为制,一滋一制,构成万物运行的底层规律。
  const sec = (s: number) => Math.round(s * fps);
  const V1_S = sec(0.32), V1_E = sec(2.94);   // 标题段
  // 段2 [3.30 - 8.88s] 仅作为时间范围参考,子事件起点由 NODE_STARTS 决定
  const V3_S = sec(9.27), V3_E = sec(16.05);  // 相生箭头段
  const V4_S = sec(17.27), V4_E = sec(23.80);  // 相克箭头段
  const V5_S = sec(25.33), V5_E = sec(30.00);  // 收尾段

  // ---------- 段内子事件时间戳(实测每个词/短语的发音起点) ----------
  // 节点:配音念到"木/火/土/金/水"的时刻(段2 内,逗号后静音结束点)
  const NODE_STARTS = [sec(4.37), sec(4.93), sec(5.61), sec(6.04), sec(6.64)];
  // 相生箭头:配音念到"木生火/火生土/土生金/金生水/水生木"的时刻(段3 内,逗号后静音结束点)
  const SHENG_STARTS = [sec(11.04), sec(11.85), sec(12.61), sec(13.38), sec(14.15)];
  // 相克箭头:配音念到"木克土/土克水/水克火/火克金/金克木"的时刻(段4 内,逗号后静音结束点)
  const KE_STARTS = [sec(19.33), sec(20.79), sec(21.63), sec(22.33), sec(23.02)];

  // ---------- 标题动画 ----------
  // 0-8:标题淡入
  // V1_S(10)- V1_S+25(35):标题上移+缩小到顶部
  const titleOpacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const titleScale = interpolate(
    frame,
    [0, 8, V1_S + 5, V1_S + 25],
    [0.9, 1, 1, 0.5],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  const titleY = interpolate(
    frame,
    [0, 8, V1_S + 5, V1_S + 25],
    [0, 0, 0, L.titleYEnd],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  // 标题在收尾段前一直显示
  const titleShow = frame >= 0 && frame < V5_S;

  // ---------- 五行节点淡入 ----------
  // 起点 = 配音念到对应字"木/火/土/金/水"的实测时刻(NODE_STARTS)
  // 不再用"从段2 起均匀分布",因为配音前导语"古人以"占 ~1s,均匀分布会让节点先于字出现
  const nodeFadeDur = 30;
  const getNodeOpacity = (i: number) => {
    const start = NODE_STARTS[i];
    return interpolate(
      frame,
      [start, start + nodeFadeDur],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
  };
  const getNodeScale = (i: number) => {
    const start = NODE_STARTS[i];
    return interpolate(
      frame,
      [start, start + nodeFadeDur],
      [0.6, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
  };

  // ---------- 相生箭头(实线) ----------
  // 起点 = 配音念到对应短语"木生火/火生土/土生金/金生水/水生木"的实测时刻(SHENG_STARTS)
  // 不再用"从 V3_S 起均匀分布",因为前导语"五行相生,循环滋养。"占 ~1.8s,均匀分布会让箭头先于短语出现
  const shengArrowDrawDur = 18; // 0.6s,落在每个"X生Y"短语念出期间
  const getShengProgress = (i: number) => {
    const start = SHENG_STARTS[i];
    return interpolate(
      frame,
      [start, start + shengArrowDrawDur],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
  };
  const getShengLabelOpacity = (i: number) => {
    const start = SHENG_STARTS[i] + shengArrowDrawDur;
    return interpolate(
      frame,
      [start, start + 20],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
  };

  // ---------- 相克箭头(虚线) ----------
  // 起点 = 配音念到对应短语"木克土/土克水/水克火/火克金/金克木"的实测时刻(KE_STARTS)
  // 不再用"从 V4_S 起均匀分布",因为前导语"五行相克,相互制衡。"占 ~2s,均匀分布会让箭头先于短语出现
  const keArrowDrawDur = 18; // 0.6s
  const getKeProgress = (i: number) => {
    const start = KE_STARTS[i];
    return interpolate(
      frame,
      [start, start + keArrowDrawDur],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
  };
  const getKeLabelOpacity = (i: number) => {
    const start = KE_STARTS[i] + keArrowDrawDur;
    return interpolate(
      frame,
      [start, start + 20],
      [0, 1],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
    );
  };

  // ---- 底部小字 ----
  // 在收尾段(V5_S)开始时淡入
  const footerOpacity = interpolate(
    frame,
    [V5_S, V5_S + 20],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }
  );

  // ---- 旁白字幕(顶部,跟随旁白段落淡入淡出) ----
  // 仅当 showSubtitle=true 时显示(预览用);渲染给剪映的无字幕版设 false
  // 时间戳按 wuxin.mp3 实际配音时间对齐(由 ffmpeg silencedetect 分析得到)
  const SUBTITLES: { start: number; end: number; text: string }[] = [
    { start: 10, end: 88, text: "看懂五行,就读懂了世间平衡之道。" },           // 0.33 - 2.93s
    { start: 99, end: 266, text: "古人以木、火、土、金、水,概括天地万物的五种基本属性。" },  // 3.30 - 8.87s
    { start: 278, end: 481, text: "五行相生,循环滋养。木生火,火生土,土生金,金生水,水生木,生生不息。" }, // 9.27 - 16.04s
    { start: 518, end: 714, text: "五行相克,相互制衡。木克土,土克水,水克火,火克金,金克木,维持平衡。" }, // 17.27 - 23.80s
    { start: 760, end: 900, text: "相生为助,相克为制,一滋一制,构成万物运行的底层规律。" }, // 25.33 - 30.00s
  ];
  const activeSub = SUBTITLES.find((s) => frame >= s.start && frame <= s.end);
  const subtitleOpacity = activeSub
    ? interpolate(
        frame,
        [activeSub.start, activeSub.start + 15, activeSub.end - 15, activeSub.end],
        [0, 1, 1, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : 0;
  const subtitleY = activeSub
    ? interpolate(frame, [activeSub.start, activeSub.start + 20], [20, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
      })
    : 0;

  // ---- 整体淡出 ----
  // 最后 30 帧淡出(870-900)
  const fadeStart = durationInFrames - 30;
  const globalOpacity = interpolate(
    frame,
    [fadeStart, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // ---- 节点位置预计算 ----
  const positions = ELEMENTS.map((_, i) => getElementPosition(i, cx, cy, L.PENTAGON_RADIUS));

  return (
    <AbsoluteFill style={{ backgroundColor: BG_COLOR }}>
      {/* ============ 旁白音频 ============ */}
      {/* includeAudio=false 时不内嵌音频:导出给剪映的画面素材用,避免双音轨 */}
      {/* includeAudio=true 时内嵌音频:预览听音同步 / 直接出片用 */}
      {includeAudio && <Audio src={staticFile("wuxin.mp3")} />}

      {/* ============ 主画面(无字幕版的旁白由后期剪映添加) ============ */}
      <div
        style={{
          width: "100%",
          height: "100%",
          opacity: globalOpacity,
          fontFamily:
            "'Source Han Sans CN', 'Source Han Sans SC', 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif",
        }}
      >
        {/* ============ 标题层 ============ */}
        {titleShow && (
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: `translate(-50%, calc(-50% + ${titleY}px)) scale(${titleScale})`,
              opacity: titleOpacity,
              textAlign: "center",
              transition: "none",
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
              五行生克演示
            </div>
            <div
              style={{
                fontSize: L.subTitleFontSize,
                fontWeight: 400,
                color: TEXT_LIGHT,
                letterSpacing: L.subTitleLetterSpacing,
              }}
            >
              相生循环滋养 · 相克相互制衡
            </div>
          </div>
        )}

        {/* ============ 五行图 SVG ============ */}
        <svg
          width={width}
          height={height}
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {/* 相生实线箭头(在节点下面) */}
          {SHENG_PAIRS.map(([a, b], i) => (
            <Arrow
              key={`sheng-${i}`}
              from={positions[a]}
              to={positions[b]}
              color={ELEMENTS[a].color}
              dashed={false}
              drawProgress={getShengProgress(i)}
              label={SHENG_LABELS[i]}
              labelOpacity={getShengLabelOpacity(i)}
              nodeRadius={L.NODE_RADIUS}
            />
          ))}

          {/* 相克虚线箭头 */}
          {KE_PAIRS.map(([a, b], i) => (
            <Arrow
              key={`ke-${i}`}
              from={positions[a]}
              to={positions[b]}
              color={ELEMENTS[a].color}
              dashed={true}
              drawProgress={getKeProgress(i)}
              label={KE_LABELS[i]}
              labelOpacity={getKeLabelOpacity(i)}
              nodeRadius={L.NODE_RADIUS}
            />
          ))}

          {/* 五行节点(最上层) */}
          {ELEMENTS.map((el, i) => (
            <WuXingNode
              key={el.name}
              element={el}
              x={positions[i].x}
              y={positions[i].y}
              opacity={getNodeOpacity(i)}
              scale={getNodeScale(i)}
              nodeRadius={L.NODE_RADIUS}
            />
          ))}
        </svg>

        {/* ============ 阶段标识(左上角,小字) ============ */}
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
          {frame < V3_S
            ? ""
            : frame < V4_S
            ? "— 相生 —"
            : frame < V5_S
            ? "— 相生 · 相克 —"
            : "— 五行生克总图 —"}
        </div>

        {/* ============ 旁白字幕(顶部,仅预览显示,渲染时通过 showSubtitle=false 关闭) ============ */}
        {showSubtitle && activeSub && (
          <div
            style={{
              position: "absolute",
              top: L.subtitleTop,
              left: 0,
              right: 0,
              textAlign: "center",
              opacity: subtitleOpacity,
              transform: `translateY(${subtitleY}px)`,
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

        {/* ============ 底部小字 ============ */}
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
            木 · 火 · 土 · 金 · 水
          </div>
          <div
            style={{
              fontSize: L.footerSubFontSize,
              color: TEXT_LIGHT,
              letterSpacing: 8,
              marginTop: 12,
            }}
          >
            循 环 制 衡
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
