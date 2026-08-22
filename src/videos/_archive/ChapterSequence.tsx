import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
  Easing,
} from "remotion";

// 章节配置:编号、标题、强调色(颜色暗示情节气氛)
const CHAPTERS = [
  { number: "第一章", title: "寻瓜而至", accent: "#4ade80", subtitle: "夏日午后,集市一角" },
  { number: "第二章", title: "开瓜查验", accent: "#facc15", subtitle: "一刀落下,红瓤乍现" },
  { number: "第三章", title: "言语对峙", accent: "#fb923c", subtitle: "卖主强辩,买者不退" },
  { number: "第四章", title: "揭穿秤弊", accent: "#ef4444", subtitle: "秤砣之下,暗藏玄机" },
  { number: "第五章", title: "拔刀冲突", accent: "#dc2626", subtitle: "言语不通,刀光相见" },
  { number: "第六章", title: "收场离去", accent: "#64748b", subtitle: "风波既定,各自散去" },
];

const CHAPTER_DURATION = 120; // 4秒/章
const FADE_IN_END = 50;
const FADE_OUT_START = 95;

const Chapter: React.FC<{
  number: string;
  title: string;
  accent: string;
  subtitle: string;
}> = ({ number, title, accent, subtitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // 章节编号:从左淡入
  const numberOpacity = interpolate(frame, [5, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const numberX = interpolate(frame, [5, 25], [-30, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // 装饰横线:宽度展开
  const lineWidth = interpolate(frame, [20, 40], [0, 240], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // 章节标题:从下淡入(spring)
  const titleProgress = spring({
    frame: frame - 25,
    fps,
    config: { damping: 14, stiffness: 90 },
  });
  const titleY = interpolate(titleProgress, [0, 1], [50, 0]);
  const titleOpacity = interpolate(frame, [25, 45], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 副标题:延迟淡入
  const subtitleOpacity = interpolate(frame, [50, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subtitleY = interpolate(frame, [50, 70], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 章节末尾:整体淡出+上移
  const fadeOut = interpolate(frame, [FADE_OUT_START, CHAPTER_DURATION], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOutY = interpolate(frame, [FADE_OUT_START, CHAPTER_DURATION], [0, -25], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 背景强调色微光
  const glowOpacity = interpolate(frame, [0, FADE_IN_END, FADE_OUT_START, CHAPTER_DURATION], [0, 0.15, 0.15, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0a0a14",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Microsoft YaHei', 'PingFang SC', 'Source Han Sans CN', sans-serif",
        opacity: fadeOut,
        transform: `translateY(${fadeOutY}px)`,
      }}
    >
      {/* 背景柔光 */}
      <div
        style={{
          position: "absolute",
          width: 1200,
          height: 1200,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent}${Math.round(glowOpacity * 255).toString(16).padStart(2, "0")} 0%, transparent 70%)`,
        }}
      />

      {/* 章节编号 */}
      <div
        style={{
          color: accent,
          fontSize: 52,
          fontWeight: 400,
          letterSpacing: 16,
          marginBottom: 24,
          opacity: numberOpacity,
          transform: `translateX(${numberX}px)`,
          paddingLeft: 16,
        }}
      >
        {number}
      </div>

      {/* 装饰横线 */}
      <div
        style={{
          width: lineWidth,
          height: 2,
          backgroundColor: accent,
          marginBottom: 40,
          opacity: 0.7,
        }}
      />

      {/* 章节标题 */}
      <div
        style={{
          color: "white",
          fontSize: 160,
          fontWeight: 800,
          letterSpacing: 12,
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
          paddingLeft: 12,
          textShadow: `0 0 40px ${accent}66`,
        }}
      >
        {title}
      </div>

      {/* 副标题(描述) */}
      <div
        style={{
          color: "#9ca3af",
          fontSize: 36,
          fontWeight: 300,
          letterSpacing: 6,
          marginTop: 30,
          opacity: subtitleOpacity,
          transform: `translateY(${subtitleY}px)`,
          paddingLeft: 6,
        }}
      >
        {subtitle}
      </div>

      {/* 底部强调点 */}
      <div
        style={{
          marginTop: 60,
          width: 6,
          height: 6,
          borderRadius: "50%",
          backgroundColor: accent,
          opacity: subtitleOpacity,
        }}
      />
    </AbsoluteFill>
  );
};

export const ChapterSequence: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a14" }}>
      {CHAPTERS.map((chapter, i) => (
        <Sequence
          key={i}
          from={i * CHAPTER_DURATION}
          durationInFrames={CHAPTER_DURATION}
          name={chapter.title}
        >
          <Chapter
            number={chapter.number}
            title={chapter.title}
            accent={chapter.accent}
            subtitle={chapter.subtitle}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
